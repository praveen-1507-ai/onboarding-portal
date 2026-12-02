import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getOnboardingState, stageLabel, stageStyles } from "@/lib/onboarding";
import { formatDate } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const filters = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

export default async function OnboardingPage({ searchParams }) {
  const session = await auth();
  const user = session?.user;

  const sp = await searchParams;
  const stage = (sp.stage ?? "").toString();

  const where = {};
  if (user?.role === "MANAGER") where.managerId = user.id;

  const employees = await prisma.employee.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      department: true,
      tasks: { select: { status: true } },
      documents: { select: { status: true } },
      allocations: { select: { returnedOn: true } },
    },
  });

  const rows = employees.map((e) => ({ employee: e, state: getOnboardingState(e) }));
  const count = (s) => rows.filter((r) => r.state.stage === s).length;

  const pendingTasks = rows
    .filter((r) => r.employee.status === "ONBOARDING")
    .reduce((sum, r) => sum + (r.state.totalTasks - r.state.doneTasks), 0);
  const doneTasks = rows.reduce((sum, r) => sum + r.state.doneTasks, 0);

  const visible = stage ? rows.filter((r) => r.state.stage === stage) : rows;

  const cards = [
    { title: "Pending", value: count("PENDING") },
    { title: "In Progress", value: count("IN_PROGRESS") },
    { title: "Completed", value: count("COMPLETED") },
    { title: "Tasks Pending", value: pendingTasks },
    { title: "Tasks Completed", value: doneTasks },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Onboarding</h1>
        <p className="text-sm text-slate-600">
          Track checklists, documents and assets for every new joiner.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/onboarding?stage=${f.value}` : "/onboarding"}
            className={buttonVariants({
              variant: stage === f.value ? "default" : "outline",
              size: "sm",
            })}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Joining Date</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-slate-500">
                    No employees found.
                  </TableCell>
                </TableRow>
              )}
              {visible.map(({ employee: e, state }) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <p className="font-medium">{e.name}</p>
                    <p className="text-xs text-slate-500">{e.email}</p>
                  </TableCell>
                  <TableCell>{e.department.name}</TableCell>
                  <TableCell>{formatDate(e.joiningDate)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-slate-900"
                          style={{ width: `${state.percent}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-600">
                        {state.doneTasks}/{state.totalTasks}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={stageStyles[state.stage]}>
                      {stageLabel[state.stage]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/onboarding/${e.id}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Open
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}