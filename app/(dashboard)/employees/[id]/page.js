import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, statusStyles, statusLabel } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EmployeeDetailPage({ params }) {
  const session = await auth();
  const role = session?.user?.role;
  if (role === "IT") redirect("/dashboard");

  const { id } = await params;
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      department: true,
      designation: true,
      manager: { select: { name: true } },
      tasks: { select: { status: true } },
      documents: { select: { status: true } },
    },
  });

  if (!employee) notFound();
  if (role === "MANAGER" && employee.managerId !== session.user.id) notFound();

  const totalTasks = employee.tasks.length;
  const doneTasks = employee.tasks.filter((t) => t.status === "DONE").length;
  const percent = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const verifiedDocs = employee.documents.filter((d) => d.status === "VERIFIED").length;

  const details = [
    ["Email", employee.email],
    ["Phone", employee.phone],
    ["Department", employee.department.name],
    ["Designation", employee.designation.name],
    ["Reporting Manager", employee.manager?.name ?? "Not assigned"],
    ["Joining Date", formatDate(employee.joiningDate)],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{employee.name}</h1>
          <Badge variant="outline" className={statusStyles[employee.status]}>
            {statusLabel(employee.status)}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Link href="/employees" className={buttonVariants({ variant: "outline" })}>
            Back
          </Link>
          {role === "HR" && (
            <Link href={`/employees/${employee.id}/edit`} className={buttonVariants()}>
              Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Employee Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Onboarding Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>
                {doneTasks} of {totalTasks} tasks done
              </span>
              <span className="font-medium">{percent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-slate-900"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="text-sm text-slate-600">
              {verifiedDocs} of {employee.documents.length} documents verified
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}