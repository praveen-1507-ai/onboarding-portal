import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import EmployeeForm from "@/components/employee-form";

export default async function NewEmployeePage() {
  const session = await auth();
  if (session?.user?.role !== "HR") redirect("/employees");

  const [departments, managers] = await Promise.all([
    prisma.department.findMany({
      orderBy: { name: "asc" },
      include: { designations: { orderBy: { name: "asc" } } },
    }),
    prisma.user.findMany({
      where: { role: "MANAGER" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const departmentOptions = departments.map((d) => ({
    id: d.id,
    name: d.name,
    designations: d.designations.map((x) => ({ id: x.id, name: x.name })),
  }));

  return <EmployeeForm departments={departmentOptions} managers={managers} />;
}