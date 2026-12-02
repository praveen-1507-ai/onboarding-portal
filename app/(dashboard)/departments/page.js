import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import DepartmentsManager from "@/components/departments-manager";

export default async function DepartmentsPage() {
  const session = await auth();
  if (session?.user?.role !== "HR") redirect("/dashboard");

  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { employees: true } },
      designations: {
        orderBy: { name: "asc" },
        include: { _count: { select: { employees: true } } },
      },
    },
  });

  const data = departments.map((d) => ({
    id: d.id,
    name: d.name,
    employeeCount: d._count.employees,
    designations: d.designations.map((x) => ({
      id: x.id,
      name: x.name,
      employeeCount: x._count.employees,
    })),
  }));

  return <DepartmentsManager departments={data} />;
}