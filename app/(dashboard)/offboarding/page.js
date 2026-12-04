import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import {
  getExitSummary,
  currentStepLabel,
  exitStatusLabel,
  exitStatusStyles,
} from "@/lib/offboarding";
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
  { value: "PENDING", label: "Pending Approval" },
  { value: "APPROVED", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
];

export default async function OffboardingPage({ searchParams }) {
  const session = await auth();
  const user = session?.user;
  const canInitiate = user?.role === "HR" || user?.role === "MANAGER";

  const sp = await searchParams;
  const status = (sp.status ?? "").toString();

  const where = {};
  if (user?.role === "MANAGER") where.employee = { managerId: user.id };

  const requests = await prisma.exitRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      checklist: { select: { team: true, done: true } },
      employee: {
        include: {
          department: true,
          allocations: { select: { returnedOn: true } },
        },
      },
    },
  });

  const rows = requests.map((r) => ({
    request: r,
    summary: getExitSummary(r, r.employee.allocations),
  }));

  const count = (s) => rows.filter((r) => r.request.status === s).length;
  const visible = ["PENDING", "APPROVED", "COMPLETED", "REJECTED"].includes(status)
    ? rows.filter((r) => r.request.status === status)
    : rows;

  const cards = [
    { title: "Pending Approval", value: count("PENDING") },
    { title: "In Progress", value: count("APPROVED") },
    { title: "Completed", value: count("COMPLETED") },
    { title: "Rejected", value: count("REJECTED") },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Offboarding</h1>
          <p className="text-sm text-slate-600">
            Manage exit requests, approvals, access removal and clearance.
          </p>
        </div>
        {canInitiate && (
          <Link href="/offboarding/new" className={buttonVariants()}>
            + Initiate Exit
          </Link>
        )}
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

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/offboarding?status=${f.value}` : "/offboarding"}
            className={buttonVariants({
              variant: status === f.value ? "default" : "outline",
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
                <TableHead>Last Working Day</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current Step</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-slate-500">
                    No exit requests found.
                  </TableCell>
                </TableRow>
              )}
              {visible.map(({ request: r, summary }) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <p className="font-medium">{r.employee.name}</p>
                    <p className="text-xs text-slate-500">{r.employee.email}</p>
                  </TableCell>
                  <TableCell>{r.employee.department.name}</TableCell>
                  <TableCell>{formatDate(r.lastWorkingDay)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={exitStatusStyles[r.status]}>
                      {exitStatusLabel[r.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {currentStepLabel(r.status, summary)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/offboarding/${r.id}`}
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