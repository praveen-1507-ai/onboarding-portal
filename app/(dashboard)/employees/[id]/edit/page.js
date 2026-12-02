import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import EmployeeForm from "@/components/employee-form";

export default async function EditEmployeePage({ params }) {
  const session = await auth();
  if (session?.user?.role !== "HR") redirect("/employees");

  const { id } = await params;

  const [employee, departments, managers] = await Promise.all([
    prisma.employee.findUnique({ where: { id } }),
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

  if (!employee) notFound();

  const departmentOptions = departments.map((d) => ({
    id: d.id,
    name: d.name,
    designations: d.designations.map((x) => ({ id: x.id, name: x.name })),
  }));

  return (
    <EmployeeForm
      departments={departmentOptions}
      managers={managers}
      employee={{
        id: employee.id,
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        departmentId: employee.departmentId,
        designationId: employee.designationId,
        managerId: employee.managerId ?? "",
        joiningDate: employee.joiningDate.toISOString().slice(0, 10),
      }}
    />
  );
}