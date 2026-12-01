"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { employeeSchema, employeeCreateSchema } from "@/lib/validations";

const DEFAULT_TASKS = [
  { title: "Collect and verify joining documents", assignedRole: "HR" },
  { title: "Share company policies and handbook", assignedRole: "HR" },
  { title: "Complete HR induction session", assignedRole: "HR" },
  { title: "Create email account and system access", assignedRole: "IT" },
  { title: "Allocate laptop and access card", assignedRole: "IT" },
  { title: "Introduce employee to the team", assignedRole: "MANAGER" },
  { title: "Set 30-day goals", assignedRole: "MANAGER" },
  { title: "Complete team induction checklist", assignedRole: "MANAGER" },
];

const DEFAULT_DOCUMENTS = [
  "ID Proof",
  "Offer Letter",
  "Address Proof",
  "Education Certificates",
];

async function isHR() {
  const session = await auth();
  return session?.user?.role === "HR";
}

async function checkRelations(data, excludeId) {
  const existing = await prisma.employee.findUnique({
    where: { email: data.email.toLowerCase() },
  });
  if (existing && existing.id !== excludeId) {
    return { fieldErrors: { email: "An employee with this email already exists" } };
  }

  const designation = await prisma.designation.findUnique({
    where: { id: data.designationId },
  });
  if (!designation || designation.departmentId !== data.departmentId) {
    return {
      fieldErrors: { designationId: "Designation does not belong to this department" },
    };
  }

  if (data.managerId) {
    const manager = await prisma.user.findUnique({ where: { id: data.managerId } });
    if (!manager || manager.role !== "MANAGER") {
      return { fieldErrors: { managerId: "Select a valid manager" } };
    }
  }
  return null;
}

export async function createEmployee(values) {
  if (!(await isHR())) return { error: "Only HR can add employees" };

  const parsed = employeeCreateSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  const problem = await checkRelations(data);
  if (problem) return problem;

  const joiningDate = new Date(data.joiningDate);

  const employee = await prisma.employee.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      departmentId: data.departmentId,
      designationId: data.designationId,
      managerId: data.managerId || null,
      joiningDate,
      status: "ONBOARDING",
      tasks: {
        create: DEFAULT_TASKS.map((t) => ({ ...t, dueDate: joiningDate })),
      },
      documents: {
        create: DEFAULT_DOCUMENTS.map((type) => ({ type })),
      },
    },
  });

  revalidatePath("/employees");
  revalidatePath("/dashboard");
  return { success: true, id: employee.id };
}

export async function updateEmployee(id, values) {
  if (!(await isHR())) return { error: "Only HR can edit employees" };

  const parsed = employeeSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  const problem = await checkRelations(data, id);
  if (problem) return problem;

  await prisma.employee.update({
    where: { id },
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      departmentId: data.departmentId,
      designationId: data.designationId,
      managerId: data.managerId || null,
      joiningDate: new Date(data.joiningDate),
    },
  });

  revalidatePath("/employees");
  revalidatePath(`/employees/${id}`);
  return { success: true, id };
}