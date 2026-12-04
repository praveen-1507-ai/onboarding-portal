import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, statusStyles, statusLabel } from "@/lib/format";
import {
  getExitSummary,
  getExitSteps,
  exitStatusLabel,
  exitStatusStyles,
} from "@/lib/offboarding";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ExitStepper from "@/components/exit-stepper";
import ExitPanel from "@/components/exit-panel";

export default async function ExitDetailPage({ params }) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect("/login");

  const { id } = await params;

  const request = await prisma.exitRequest.findUnique({
    where: { id },
    include: {
      checklist: { orderBy: { id: "asc" } },
      employee: {
        include: {
          department: true,
          designation: true,
          manager: { select: { name: true } },
          allocations: { include: { asset: true }, orderBy: { allocatedOn: "desc" } },
        },
      },
    },
  });

  if (!request) notFound();
  const employee = request.employee;
  if (user.role === "MANAGER" && employee.managerId !== user.id) notFound();

  const summary = getExitSummary(request, employee.allocations);
  const steps = getExitSteps(request.status, summary);

  const canDecide =
    request.status === "PENDING" &&
    ((user.role === "MANAGER" && employee.managerId === user.id) ||
      (user.role === "HR" && !employee.managerId));

  const details = [
    ["Department", employee.department.name],
    ["Designation", employee.designation.name],
    ["Reporting Manager", employee.manager?.name ?? "Not assigned"],
    ["Requested On", formatDate(request.createdAt)],
    ["Last Working Day", formatDate(request.lastWorkingDay)],
    ["Employee Status", statusLabel(employee.status)],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{employee.name}</h1>
          <Badge variant="outline" className={exitStatusStyles[request.status]}>
            {exitStatusLabel[request.status]}
          </Badge>
          <Badge variant="outline" className={statusStyles[employee.status]}>
            {statusLabel(employee.status)}
          </Badge>
        </div>
        <Link href="/offboarding" className={buttonVariants({ variant: "outline" })}>
          Back
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Exit progress</CardTitle>
        </CardHeader>
        <CardContent>
          <ExitStepper steps={steps} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Request details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-3">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium">{value}</dd>
              </div>
            ))}
            <div className="sm:col-span-3">
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                Reason
              </dt>
              <dd className="mt-1 text-sm">{request.reason}</dd>
            </div>
            {request.managerRemarks && (
              <div className="sm:col-span-3">
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  Manager remarks
                </dt>
                <dd className="mt-1 text-sm">{request.managerRemarks}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      <ExitPanel
        request={{ id: request.id, status: request.status }}
        employeeName={employee.name}
        managerName={employee.manager?.name ?? null}
        checklist={request.checklist.map((c) => ({
          id: c.id,
          item: c.item,
          team: c.team,
          done: c.done,
        }))}
        allocations={employee.allocations.map((a) => ({
          id: a.id,
          assetType: a.asset.type,
          serialNo: a.asset.serialNo,
          allocatedOn: a.allocatedOn.toISOString(),
          returnedOn: a.returnedOn ? a.returnedOn.toISOString() : null,
          returnVerified: a.returnVerified,
        }))}
        role={user.role}
        canDecide={canDecide}
        summary={summary}
      />
    </div>
  );
}