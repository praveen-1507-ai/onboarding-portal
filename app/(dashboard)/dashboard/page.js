import Link from "next/link";
import { Users, UserCheck, UserPlus, UserMinus } from "lucide-react";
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
    { title: "Total Employees", value: total, icon: Users, tone: "bg-indigo-50 text-indigo-600" },
    { title: "Active", value: active, icon: UserCheck, tone: "bg-emerald-50 text-emerald-600" },
    { title: "Onboarding", value: onboarding, icon: UserPlus, tone: "bg-amber-50 text-amber-600" },
    { title: "Offboarding", value: offboarding, icon: UserMinus, tone: "bg-rose-50 text-rose-600" },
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

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white md:p-8"
        style={{
          background: "linear-gradient(120deg, var(--hero-from), var(--hero-to))",
        }}
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 right-24 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative">
          <p className="text-sm text-indigo-100">{today}</p>
          <h1 className="mt-1 text-2xl font-semibold md:text-3xl">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-indigo-100">
            {isManager
              ? "Here is an overview of your team."
              : "Here is an overview of your organisation."}
          </p>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.title} className="transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{c.title}</p>
                  <p className="mt-1 text-3xl font-bold">{c.value}</p>
                </div>
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.tone}`}
                >
                  <Icon className="h-6 w-6" />
                </span>
              </CardContent>
            </Card>
          );
        })}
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
                          className="h-full rounded-full bg-primary"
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