import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await auth();

  const [total, onboarding, active, offboarding] = await Promise.all([
    prisma.employee.count(),
    prisma.employee.count({ where: { status: "ONBOARDING" } }),
    prisma.employee.count({ where: { status: "ACTIVE" } }),
    prisma.employee.count({ where: { status: "OFFBOARDING" } }),
  ]);

  const cards = [
    { title: "Total Employees", value: total },
    { title: "Onboarding", value: onboarding },
    { title: "Active", value: active },
    { title: "Offboarding", value: offboarding },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome back, {session?.user?.name}
        </h1>
        <p className="text-sm text-slate-600">
          Here is an overview of your organisation.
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
    </div>
  );
}