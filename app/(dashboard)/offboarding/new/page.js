import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ExitRequestForm from "@/components/exit-request-form";

export default async function NewExitPage() {
  const session = await auth();
  const user = session?.user;
  if (user?.role !== "HR" && user?.role !== "MANAGER") redirect("/offboarding");

  const where = {
    status: "ACTIVE",
    exitRequests: { none: { status: { in: ["PENDING", "APPROVED"] } } },
  };
  if (user.role === "MANAGER") where.managerId = user.id;

  const employees = await prisma.employee.findMany({
    where,
    orderBy: { name: "asc" },
    select: { id: true, name: true, department: { select: { name: true } } },
  });

  return (
    <ExitRequestForm
      employees={employees.map((e) => ({
        id: e.id,
        name: e.name,
        department: e.department.name,
      }))}
    />
  );
}