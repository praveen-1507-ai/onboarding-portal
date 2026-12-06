import { Users, UserCheck, UserPlus, UserMinus } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import DashboardCharts from "@/components/dashboard-charts";
import Art from "@/components/premium/art";
import FxButton from "@/components/premium/button";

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
      select: { name: true, _count: { select: { employees: { where: empWhere } } } },
    }),
    prisma.onboardingTask.count({
      where: { status: "PENDING", employee: { ...empWhere, status: "ONBOARDING" } },
    }),
    prisma.onboardingTask.count({ where: { status: "DONE", employee: empWhere } }),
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
    { title: "Total employees", value: total, icon: Users, grad: "from-sky-400 to-blue-600" },
    { title: "Active", value: active, icon: UserCheck, grad: "from-emerald-300 to-emerald-600" },
    { title: "Onboarding", value: onboarding, icon: UserPlus, grad: "from-amber-300 to-amber-600" },
    { title: "Offboarding", value: offboarding, icon: UserMinus, grad: "from-orange-300 to-orange-600" },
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
      <div className="fx-card relative overflow-hidden p-6 md:p-8">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_300px]">
          <div>
            <p className="fx-eyebrow">{today}</p>
            <h1 className="fx-t-h1 mt-4">
              Welcome back, <span className="fx-text-gradient">{user?.name}</span>
            </h1>
            <p className="fx-t-body mt-2 max-w-lg">
              {isManager
                ? "Here is an overview of your team."
                : "Here is an overview of your organisation."}
            </p>
          </div>
          <div className="hidden md:block">
            <Art name="team" className="h-auto w-full" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className="fx-card fx-card-hover flex items-center justify-between p-5">
              <div>
                <p className="fx-t-small font-medium">{c.title}</p>
                <p className="fx-t-num mt-1 text-4xl text-white">{c.value}</p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${c.grad} text-white shadow-lg`}>
                <Icon className="h-6 w-6" />
              </span>
            </div>
          );
        })}
      </div>

      <DashboardCharts
        deptData={deptData}
        taskData={taskData}
        assetData={assetData}
        exitData={exitData}
      />

      <div className="fx-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="fx-t-h3">Employee onboarding progress</h2>
          <FxButton href="/onboarding" variant="outline" tone="violet" size="sm" arrow>
            View all
          </FxButton>
        </div>

        {onboardingEmployees.length === 0 ? (
          <p className="fx-t-small py-6 text-center">No employees are onboarding right now.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {onboardingEmployees.map((e) => {
              const totalTasks = e.tasks.length;
              const done = e.tasks.filter((t) => t.status === "DONE").length;
              const percent = totalTasks ? Math.round((done / totalTasks) * 100) : 0;
              return (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div className="min-w-[140px]">
                    <p className="text-sm font-semibold text-white">{e.name}</p>
                    <p className="fx-t-small text-xs">{e.department.name}</p>
                  </div>
                  <div className="flex flex-1 items-center gap-3 sm:max-w-sm">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${percent}%`, background: "linear-gradient(90deg,#34d399,#22d3ee)" }}
                      />
                    </div>
                    <span className="w-24 text-right text-xs text-slate-300">
                      {done}/{totalTasks} ({percent}%)
                    </span>
                  </div>
                  <FxButton href={`/onboarding/${e.id}`} variant="glass" tone="cyan" size="sm">
                    Open
                  </FxButton>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}