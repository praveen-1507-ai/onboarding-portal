"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  exitRequestSchema,
  getExitSummary,
  IT_ITEMS,
  HR_ITEMS,
} from "@/lib/offboarding";

async function currentUser() {
  const session = await auth();
  return session?.user ?? null;
}

function refresh(requestId) {
  revalidatePath("/offboarding");
  if (requestId) revalidatePath(`/offboarding/${requestId}`);
  revalidatePath("/employees");
  revalidatePath("/dashboard");
  revalidatePath("/assets");
  revalidatePath("/onboarding");
}

/* ---------- 1. Initiate ---------- */

export async function initiateExit(values) {
  const user = await currentUser();
  if (user?.role !== "HR" && user?.role !== "MANAGER") {
    return { error: "Only HR or a manager can start an exit request" };
  }

  const parsed = exitRequestSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { employeeId, reason, lastWorkingDay } = parsed.data;

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) return { error: "Employee not found" };
  if (user.role === "MANAGER" && employee.managerId !== user.id) {
    return { error: "This employee is not in your team" };
  }
  if (employee.status !== "ACTIVE") {
    return { error: "An exit request can only be raised for an active employee" };
  }

  const open = await prisma.exitRequest.findFirst({
    where: { employeeId, status: { in: ["PENDING", "APPROVED"] } },
  });
  if (open) return { error: "This employee already has an open exit request" };

  const lastDay = new Date(lastWorkingDay);
  if (Number.isNaN(lastDay.getTime())) {
    return { error: "Enter a valid last working day" };
  }
  if (lastDay.getTime() < Date.now() - 24 * 60 * 60 * 1000) {
    return { error: "Last working day cannot be in the past" };
  }

  const request = await prisma.exitRequest.create({
    data: { employeeId, reason, lastWorkingDay: lastDay },
  });

  refresh(request.id);
  return { success: true, id: request.id };
}

/* ---------- 2. Manager approval ---------- */

export async function decideExit(requestId, decision, remarks) {
  const user = await currentUser();

  const request = await prisma.exitRequest.findUnique({
    where: { id: requestId },
    include: { employee: true },
  });
  if (!request) return { error: "Exit request not found" };
  if (request.status !== "PENDING") {
    return { error: "This request has already been decided" };
  }

  const managerId = request.employee.managerId;
  const allowed =
    (user?.role === "MANAGER" && managerId === user.id) ||
    (user?.role === "HR" && !managerId);
  if (!allowed) {
    return {
      error: managerId
        ? "Only the employee's manager can approve or reject this request"
        : "Only HR can decide when the employee has no manager",
    };
  }

  const note = (remarks ?? "").trim();
  if (note.length > 300) return { error: "Remarks are too long (300 characters maximum)" };

  try {
    if (decision === "REJECT") {
      if (note.length < 3) {
        return { error: "Enter a reason for rejecting (at least 3 characters)" };
      }
      const rejected = await prisma.exitRequest.updateMany({
        where: { id: requestId, status: "PENDING" },
        data: { status: "REJECTED", managerRemarks: note },
      });
      if (rejected.count === 0) {
        return { error: "This request has already been decided" };
      }
    } else if (decision === "APPROVE") {
      await prisma.$transaction(async (tx) => {
        const approved = await tx.exitRequest.updateMany({
          where: { id: requestId, status: "PENDING" },
          data: { status: "APPROVED", managerRemarks: note || null },
        });
        if (approved.count === 0) throw new Error("DECIDED");

        await tx.employee.update({
          where: { id: request.employeeId },
          data: { status: "OFFBOARDING" },
        });

        await tx.exitChecklist.createMany({
          data: [
            ...IT_ITEMS.map((item) => ({ exitRequestId: requestId, item, team: "IT" })),
            ...HR_ITEMS.map((item) => ({ exitRequestId: requestId, item, team: "HR" })),
          ],
        });
      });
    } else {
      return { error: "Invalid decision" };
    }
  } catch (e) {
    if (e.message === "DECIDED") {
      return { error: "This request has already been decided" };
    }
    return { error: "Could not save the decision. Please try again." };
  }

  refresh(requestId);
  return { success: true };
}

/* ---------- 3. IT and HR checklist ---------- */

export async function toggleChecklistItem(itemId) {
  const user = await currentUser();
  if (!user) return { error: "Please sign in again" };

  const item = await prisma.exitChecklist.findUnique({
    where: { id: itemId },
    include: { exitRequest: true },
  });
  if (!item) return { error: "Checklist item not found" };
  if (item.exitRequest.status !== "APPROVED") {
    return { error: "This checklist is locked" };
  }
  if (user.role !== item.team) {
    return { error: `Only ${item.team} can complete this item` };
  }

  await prisma.exitChecklist.update({
    where: { id: itemId },
    data: { done: !item.done },
  });

  refresh(item.exitRequestId);
  return { success: true };
}

/* ---------- 4. Asset return ---------- */

export async function verifyAssetReturn(requestId, allocationId) {
  const user = await currentUser();
  if (user?.role !== "HR" && user?.role !== "IT") {
    return { error: "Only HR or IT can verify asset returns" };
  }

  const request = await prisma.exitRequest.findUnique({ where: { id: requestId } });
  if (!request) return { error: "Exit request not found" };
  if (request.status !== "APPROVED") return { error: "This request is not in progress" };

  const allocation = await prisma.assetAllocation.findUnique({
    where: { id: allocationId },
  });
  if (!allocation || allocation.employeeId !== request.employeeId) {
    return { error: "Allocation not found for this employee" };
  }
  if (allocation.returnedOn) return { error: "This asset was already returned" };

  try {
    await prisma.$transaction(async (tx) => {
      const closed = await tx.assetAllocation.updateMany({
        where: { id: allocationId, returnedOn: null },
        data: { returnedOn: new Date(), returnVerified: true },
      });
      if (closed.count === 0) throw new Error("ALREADY_RETURNED");

      await tx.asset.update({
        where: { id: allocation.assetId },
        data: { status: "AVAILABLE" },
      });
    });
  } catch (e) {
    if (e.message === "ALREADY_RETURNED") {
      return { error: "This asset was already returned" };
    }
    return { error: "Could not verify the return. Please try again." };
  }

  refresh(requestId);
  return { success: true };
}

/* ---------- 5. HR clearance ---------- */

export async function grantClearance(requestId) {
  const user = await currentUser();
  if (user?.role !== "HR") return { error: "Only HR can grant clearance" };

  const request = await prisma.exitRequest.findUnique({
    where: { id: requestId },
    include: {
      checklist: { select: { team: true, done: true } },
      employee: { include: { allocations: { select: { returnedOn: true } } } },
    },
  });
  if (!request) return { error: "Exit request not found" };
  if (request.status !== "APPROVED") return { error: "This request is not in progress" };

  const summary = getExitSummary(request, request.employee.allocations);
  if (!summary.checks.it) {
    return { error: "Complete the IT access removal checklist first" };
  }
  if (!summary.checks.assets) {
    return { error: "Verify the return of all company assets first" };
  }
  if (!summary.checks.hr) {
    return { error: "Complete all HR clearance items first" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const done = await tx.exitRequest.updateMany({
        where: { id: requestId, status: "APPROVED" },
        data: { status: "COMPLETED" },
      });
      if (done.count === 0) throw new Error("DECIDED");

      await tx.employee.update({
        where: { id: request.employeeId },
        data: { status: "EXITED" },
      });
    });
  } catch {
    return { error: "Could not grant clearance. Please try again." };
  }

  refresh(requestId);
  return { success: true };
}