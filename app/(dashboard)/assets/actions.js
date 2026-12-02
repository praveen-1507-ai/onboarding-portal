"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ASSET_TYPES } from "@/lib/assets";

const assetSchema = z.object({
  type: z.enum(ASSET_TYPES, { message: "Select an asset type" }),
  serialNo: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9-]{3,30}$/,
      "Serial number must be 3 to 30 letters, numbers or hyphens"
    ),
});

async function isAssetStaff() {
  const session = await auth();
  const role = session?.user?.role;
  return role === "HR" || role === "IT";
}

function refresh(employeeId) {
  revalidatePath("/assets");
  revalidatePath("/dashboard");
  revalidatePath("/onboarding");
  if (employeeId) revalidatePath(`/onboarding/${employeeId}`);
}

export async function addAsset(values) {
  if (!(await isAssetStaff())) {
    return { error: "Only HR or IT can manage assets" };
  }

  const parsed = assetSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const type = parsed.data.type;
  const serialNo = parsed.data.serialNo.toUpperCase();

  const exists = await prisma.asset.findFirst({
    where: { serialNo: { equals: serialNo, mode: "insensitive" } },
  });
  if (exists) return { error: "An asset with this serial number already exists" };

  await prisma.asset.create({ data: { type, serialNo } });

  refresh();
  return { success: true };
}

export async function allocateAsset(assetId, employeeId, allocatedOn) {
  if (!(await isAssetStaff())) {
    return { error: "Only HR or IT can allocate assets" };
  }
  if (!assetId) return { error: "Select an asset" };
  if (!employeeId) return { error: "Select an employee" };

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) return { error: "Employee not found" };
  if (!["ONBOARDING", "ACTIVE"].includes(employee.status)) {
    return { error: "Assets can only be allocated to onboarding or active employees" };
  }

  let date = new Date();
  if (allocatedOn) {
    date = new Date(allocatedOn);
    if (Number.isNaN(date.getTime())) {
      return { error: "Enter a valid allocation date" };
    }
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    if (date > endOfToday) {
      return { error: "Allocation date cannot be in the future" };
    }
  }

  try {
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.asset.updateMany({
        where: { id: assetId, status: "AVAILABLE" },
        data: { status: "ALLOCATED" },
      });
      if (claimed.count === 0) throw new Error("ASSET_TAKEN");

      await tx.assetAllocation.create({
        data: { assetId, employeeId, allocatedOn: date },
      });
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

export async function markAssetReturned(assetId) {
  if (!(await isAssetStaff())) {
    return { error: "Only HR or IT can record returns" };
  }

  const allocation = await prisma.assetAllocation.findFirst({
    where: { assetId, returnedOn: null },
  });
  if (!allocation) return { error: "This asset is not currently allocated" };

  try {
    await prisma.$transaction(async (tx) => {
      const closed = await tx.assetAllocation.updateMany({
        where: { id: allocation.id, returnedOn: null },
        data: { returnedOn: new Date(), returnVerified: true },
      });
      if (closed.count === 0) throw new Error("ALREADY_RETURNED");

      await tx.asset.update({
        where: { id: assetId },
        data: { status: "AVAILABLE" },
      });
    });
  } catch (e) {
    if (e.message === "ALREADY_RETURNED") {
      return { error: "This asset was already returned" };
    }
    return { error: "Could not record the return. Please try again." };
  }

  refresh(allocation.employeeId);
  return { success: true };
}
