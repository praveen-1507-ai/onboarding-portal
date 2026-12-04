"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getOnboardingState } from "@/lib/onboarding";

const ROLE_LABEL = { HR: "HR", IT: "IT", MANAGER: "the manager" };
const ROLES = ["HR", "IT", "MANAGER"];
const CLOSED = "Onboarding is already closed for this employee";

async function currentUser() {
  const session = await auth();
  return session?.user ?? null;
}

function refresh(employeeId) {
  revalidatePath("/onboarding");
  revalidatePath(`/onboarding/${employeeId}`);
  revalidatePath("/employees");
  revalidatePath("/dashboard");
}

/* ---------- Tasks ---------- */

export async function toggleTask(taskId) {
  const user = await currentUser();
  if (!user) return { error: "Please sign in again" };

  const task = await prisma.onboardingTask.findUnique({
    where: { id: taskId },
    include: { employee: true },
  });
  if (!task) return { error: "Task not found" };
  if (task.employee.status !== "ONBOARDING") return { error: CLOSED };

  if (user.role !== task.assignedRole) {
    return { error: `Only ${ROLE_LABEL[task.assignedRole]} can complete this task` };
  }
  if (user.role === "MANAGER" && task.employee.managerId !== user.id) {
    return { error: "This employee is not in your team" };
  }

  const isDone = task.status === "DONE";
  await prisma.onboardingTask.update({
    where: { id: taskId },
    data: {
      status: isDone ? "PENDING" : "DONE",
      completedAt: isDone ? null : new Date(),
    },
  });

  refresh(task.employeeId);
  return { success: true };
}

export async function assignTask(employeeId, values) {
  const user = await currentUser();
  if (user?.role !== "HR") return { error: "Only HR can assign tasks" };

  const title = (values?.title ?? "").trim();
  if (title.length < 3) return { error: "Task title must be at least 3 characters" };
  if (title.length > 120) return { error: "Task title is too long" };
  if (!ROLES.includes(values?.assignedRole)) {
    return { error: "Select who the task is assigned to" };
  }

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) return { error: "Employee not found" };
  if (employee.status !== "ONBOARDING") return { error: CLOSED };

  let dueDate = null;
  if (values.dueDate) {
    dueDate = new Date(values.dueDate);
    if (Number.isNaN(dueDate.getTime())) return { error: "Enter a valid due date" };
  }

  await prisma.onboardingTask.create({
    data: { employeeId, title, assignedRole: values.assignedRole, dueDate },
  });

  refresh(employeeId);
  return { success: true };
}

/* ---------- Documents ---------- */

async function loadDocument(documentId) {
  const user = await currentUser();
  if (user?.role !== "HR") return { error: "Only HR can manage documents" };

  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: { employee: true },
  });
  if (!doc) return { error: "Document not found" };
  if (doc.employee.status !== "ONBOARDING") return { error: CLOSED };
  return { doc };
}

export async function uploadDocument(documentId, fileName) {
  const found = await loadDocument(documentId);
  if (found.error) return found;

  const name = (fileName ?? "").trim();
  if (name.length < 3) {
    return { error: "Enter the file name or link (at least 3 characters)" };
  }
  if (name.length > 200) return { error: "File name or link is too long" };

  await prisma.document.update({
    where: { id: documentId },
    data: { fileUrl: name, status: "PENDING", remarks: null },
  });

  refresh(found.doc.employeeId);
  return { success: true };
}

export async function verifyDocument(documentId) {
  const found = await loadDocument(documentId);
  if (found.error) return found;
  if (!found.doc.fileUrl) return { error: "Upload the document before verifying it" };

  await prisma.document.update({
    where: { id: documentId },
    data: { status: "VERIFIED", remarks: null },
  });

  refresh(found.doc.employeeId);
  return { success: true };
}

export async function rejectDocument(documentId, remarks) {
  const found = await loadDocument(documentId);
  if (found.error) return found;
  if (!found.doc.fileUrl) return { error: "Upload the document before reviewing it" };

  const reason = (remarks ?? "").trim();
  if (reason.length < 3) return { error: "Enter a reason for rejecting (at least 3 characters)" };
  if (reason.length > 200) return { error: "The reason is too long" };

  await prisma.document.update({
    where: { id: documentId },
    data: { status: "REJECTED", remarks: reason },
  });

  refresh(found.doc.employeeId);
  return { success: true };
}

/* ---------- Assets ---------- */

export async function allocateAssetToEmployee(employeeId, assetId) {
  const user = await currentUser();
  if (user?.role !== "HR" && user?.role !== "IT") {
    return { error: "Only HR or IT can allocate assets" };
  }
  if (!assetId) return { error: "Select an asset" };

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) return { error: "Employee not found" };
  if (employee.status !== "ONBOARDING") return { error: CLOSED };

  try {
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.asset.updateMany({
        where: { id: assetId, status: "AVAILABLE" },
        data: { status: "ALLOCATED" },
      });
      if (claimed.count === 0) throw new Error("ASSET_TAKEN");
      await tx.assetAllocation.create({ data: { assetId, employeeId } });
    });
  } catch (e) {
    if (e.message === "ASSET_TAKEN") {
      return { error: "This asset is no longer available" };
    }
    return { error: "Could not allocate the asset. Please try again." };
  }

  refresh(employeeId);
  return { success: true };
}

/* ---------- Complete onboarding ---------- */

export async function completeOnboarding(employeeId) {
  const user = await currentUser();
  if (user?.role !== "HR") return { error: "Only HR can complete onboarding" };

  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: {
      tasks: { select: { status: true } },
      documents: { select: { status: true } },
      allocations: { select: { returnedOn: true } },
    },
  });
  if (!employee) return { error: "Employee not found" };
  if (employee.status !== "ONBOARDING") return { error: "Onboarding is already completed" };

  const state = getOnboardingState(employee);
  if (!state.checks.tasks) return { error: "Complete all onboarding tasks first" };
  if (!state.checks.documents) return { error: "All documents must be verified first" };
  if (!state.checks.assets) return { error: "Allocate at least one asset first" };

  await prisma.employee.update({
    where: { id: employeeId },
    data: { status: "ACTIVE" },
  });

  refresh(employeeId);
  return { success: true };
}