import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import DashboardCharts from "@/components/dashboard-charts";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await auth();
  const user = session?.user;
  const isManager = user?.role === "MANAGER";
  const showAssets = user?.role === "HR" || user?.role === "IT";
  const empWhere = isManager ? { managerId: user.id } : {};

  const [
    total,
    onboarding,
    active,
    offboarding,
    departments,
    pendingTasks,
    doneTasks,
    assetsAvailable,
    assetsAllocated,
    exitCounts,
    onboardingEmployees,
  ] = await Promise.all([
    prisma.employee.count({ where: empWhere }),
    prisma.employee.count({ where: { ...empWhere, status: "ONBOARDING" } }),
    prisma.employee.count({ where: { ...empWhere, status: "ACTIVE" } }),
    prisma.employee.count({ where: { ...empWhere, status: "OFFBOARDING" } }),
    prisma.department.findMany({
      orderBy: { name: "asc" },
      select: {
        name: true,
        _count: { select: { employees: { where: empWhere } } },
      },
    }),
    prisma.onboardingTask.count({
      where: { status: "PENDING", employee: { ...empWhere, status: "ONBOARDING" } },
    }),
    prisma.onboardingTask.count({
      where: { status: "DONE", employee: empWhere },
    }),
    showAssets ? prisma.asset.count({ where: { status: "AVAILABLE" } }) : 0,
    showAssets ? prisma.asset.count({ where: { status: "ALLOCATED" } }) : 0,
    Promise.all(
      ["PENDING", "APPROVED", "COMPLETED", "REJECTED"].map((s) =>
        prisma.exitRequest.count({ where: { status: s, employee: empWhere } })
      )
    ),
    prisma.employee.findMany({
      where: { ...empWhere, status: "ONBOARDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { department: true, tasks: { select: { status: true } } },
    }),
  ]);

  const cards = [
    { title: "Total Employees", value: total },
    { title: "Active", value: active },
    { title: "Onboarding", value: onboarding },
    { title: "Offboarding", value: offboarding },
  ];

  const deptData = departments
    .map((d) => ({ name: d.name, value: d._count.employees }))
    .filter((d) => d.value > 0);

  const taskData = [
    { name: "Pending", value: pendingTasks },
    { name: "Completed", value: doneTasks },
  ];

  const assetData = showAssets
    ? [
        { name: "Available", value: assetsAvailable },
        { name: "Allocated", value: assetsAllocated },
      ]
    : null;

  const exitData = [
    { name: "Pending approval", value: exitCounts[0] },
    { name: "In progress", value: exitCounts[1] },
    { name: "Completed", value: exitCounts[2] },
    { name: "Rejected", value: exitCounts[3] },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome back, {user?.name}
        </h1>
        <p className="text-sm text-slate-600">
          {isManager
            ? "Here is an overview of your team."
            : "Here is an overview of your organisation."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {c.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <DashboardCharts
        deptData={deptData}
        taskData={taskData}
        assetData={assetData}
        exitData={exitData}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Employee onboarding progress</CardTitle>
          <Link
            href="/onboarding"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {onboardingEmployees.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">
              No employees are onboarding right now.
            </p>
          ) : (
            <ul className="divide-y">
              {onboardingEmployees.map((e) => {
                const totalTasks = e.tasks.length;
                const done = e.tasks.filter((t) => t.status === "DONE").length;
                const percent = totalTasks
                  ? Math.round((done / totalTasks) * 100)
                  : 0;
                return (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-[140px]">
                      <p className="text-sm font-medium">{e.name}</p>
                      <p className="text-xs text-slate-500">{e.department.name}</p>
                    </div>
                    <div className="flex flex-1 items-center gap-3 sm:max-w-sm">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-slate-900"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-20 text-right text-xs text-slate-600">
                        {done}/{totalTasks} ({percent}%)
                      </span>
                    </div>
                    <Link
                      href={`/onboarding/${e.id}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Open
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}