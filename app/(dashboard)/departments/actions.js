"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function isHR() {
  const session = await auth();
  return session?.user?.role === "HR";
}

export async function addDepartment(name) {
  if (!(await isHR())) return { error: "Only HR can manage departments" };

  const clean = (name ?? "").trim();
  if (clean.length < 2) {
    return { error: "Department name must be at least 2 characters" };
  }

  const exists = await prisma.department.findFirst({
    where: { name: { equals: clean, mode: "insensitive" } },
  });
  if (exists) return { error: "This department already exists" };

  await prisma.department.create({ data: { name: clean } });
  revalidatePath("/departments");
  return { success: true };
}

export async function addDesignation(departmentId, name) {
  if (!(await isHR())) return { error: "Only HR can manage designations" };
  if (!departmentId) return { error: "Select a department" };

  const clean = (name ?? "").trim();
  if (clean.length < 2) {
    return { error: "Designation name must be at least 2 characters" };
  }

  const department = await prisma.department.findUnique({
    where: { id: departmentId },
  });
  if (!department) return { error: "Department not found" };

  const exists = await prisma.designation.findFirst({
    where: { departmentId, name: { equals: clean, mode: "insensitive" } },
  });
  if (exists) return { error: "This designation already exists in the department" };

  await prisma.designation.create({ data: { name: clean, departmentId } });
  revalidatePath("/departments");
  return { success: true };
}

export async function deleteDepartment(id) {
  if (!(await isHR())) return { error: "Only HR can manage departments" };

  const employeeCount = await prisma.employee.count({
    where: { departmentId: id },
  });
  if (employeeCount > 0) {
    return {
      error: `Cannot delete: ${employeeCount} employee(s) belong to this department`,
    };
  }

  await prisma.$transaction([
    prisma.designation.deleteMany({ where: { departmentId: id } }),
    prisma.department.delete({ where: { id } }),
  ]);
  revalidatePath("/departments");
  return { success: true };
}

export async function deleteDesignation(id) {
  if (!(await isHR())) return { error: "Only HR can manage designations" };

  const employeeCount = await prisma.employee.count({
    where: { designationId: id },
  });
  if (employeeCount > 0) {
    return {
      error: `Cannot delete: ${employeeCount} employee(s) hold this designation`,
    };
  }

  await prisma.designation.delete({ where: { id } });
  revalidatePath("/departments");
  return { success: true };
}