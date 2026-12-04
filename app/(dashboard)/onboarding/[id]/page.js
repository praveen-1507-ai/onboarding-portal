import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getOnboardingState } from "@/lib/onboarding";
import { formatDate, statusStyles, statusLabel } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import OnboardingPanel from "@/components/onboarding-panel";

export default async function OnboardingDetailPage({ params }) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect("/login");

  const { id } = await params;

  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      department: true,
      designation: true,
      tasks: { orderBy: { id: "asc" } },
      documents: { orderBy: { createdAt: "asc" } },
      allocations: { include: { asset: true }, orderBy: { allocatedOn: "desc" } },
    },
  });

  if (!employee) notFound();
  if (user.role === "MANAGER" && employee.managerId !== user.id) notFound();

  const availableAssets = await prisma.asset.findMany({
    where: { status: "AVAILABLE" },
    orderBy: [{ type: "asc" }, { serialNo: "asc" }],
    select: { id: true, type: true, serialNo: true },
  });

  const state = getOnboardingState(employee);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{employee.name}</h1>
            <Badge variant="outline" className={statusStyles[employee.status]}>
              {statusLabel(employee.status)}
            </Badge>
          </div>
          <p className="text-sm text-slate-600">
            {employee.designation.name} · {employee.department.name} · Joining{" "}
            {formatDate(employee.joiningDate)}
          </p>
        </div>
        <Link href="/onboarding" className={buttonVariants({ variant: "outline" })}>
          Back
        </Link>
      </div>

      <OnboardingPanel
        employee={{ id: employee.id, name: employee.name, status: employee.status }}
        tasks={employee.tasks.map((t) => ({
          id: t.id,
          title: t.title,
          assignedRole: t.assignedRole,
          status: t.status,
          dueDate: t.dueDate ? t.dueDate.toISOString() : null,
          completedAt: t.completedAt ? t.completedAt.toISOString() : null,
        }))}
        documents={employee.documents.map((d) => ({
          id: d.id,
          type: d.type,
          fileUrl: d.fileUrl,
          status: d.status,
          remarks: d.remarks,
        }))}
        allocations={employee.allocations.map((a) => ({
          id: a.id,
          assetType: a.asset.type,
          serialNo: a.asset.serialNo,
          allocatedOn: a.allocatedOn.toISOString(),
          returnedOn: a.returnedOn ? a.returnedOn.toISOString() : null,
        }))}
        availableAssets={availableAssets}
        role={user.role}
        isOwnTeam={employee.managerId === user.id}
        state={state}
      />
    </div>
  );
}