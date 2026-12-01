import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statuses = ["ONBOARDING", "ACTIVE", "OFFBOARDING", "EXITED"];

const statusStyles = {
  ONBOARDING: "border-amber-300 bg-amber-50 text-amber-700",
  ACTIVE: "border-green-300 bg-green-50 text-green-700",
  OFFBOARDING: "border-orange-300 bg-orange-50 text-orange-700",
  EXITED: "border-slate-300 bg-slate-100 text-slate-600",
};

const selectClass =
  "h-9 rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

function formatDate(date) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function EmployeesPage({ searchParams }) {
  const session = await auth();
  if (session?.user?.role === "IT") redirect("/dashboard");
  const isHR = session?.user?.role === "HR";

  const sp = await searchParams;
  const q = (sp.q ?? "").toString().trim();
  const department = (sp.department ?? "").toString();
  const status = (sp.status ?? "").toString();

  const where = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  if (department) where.departmentId = department;
  if (statuses.includes(status)) where.status = status;
  if (session.user.role === "MANAGER") where.managerId = session.user.id;

  const [employees, departments] = await Promise.all([
    prisma.employee.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { department: true, designation: true },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Employees</h1>
          <p className="text-sm text-slate-600">
            {employees.length} employee{employees.length === 1 ? "" : "s"} found
          </p>
        </div>
        {isHR && (
          <Link href="/employees/new" className={buttonVariants()}>
            + Add Employee
          </Link>
        )}
      </div>

      <form method="get" className="flex flex-wrap gap-3">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search name or email"
          className="w-full sm:w-64"
        />
        <select name="department" defaultValue={department} className={selectClass}>
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} className={selectClass}>
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        <Button type="submit">Filter</Button>
        <Link href="/employees" className={buttonVariants({ variant: "outline" })}>
          Reset
        </Link>
      </form>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Designation</TableHead>
                <TableHead>Joining Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-slate-500">
                    No employees found.
                  </TableCell>
                </TableRow>
              )}
              {employees.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <p className="font-medium">{e.name}</p>
                    <p className="text-xs text-slate-500">{e.email}</p>
                  </TableCell>
                  <TableCell>{e.department.name}</TableCell>
                  <TableCell>{e.designation.name}</TableCell>
                  <TableCell>{formatDate(e.joiningDate)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusStyles[e.status]}>
                      {e.status.charAt(0) + e.status.slice(1).toLowerCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/employees/${e.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        View
                      </Link>
                      {isHR && (
                        <Link
                          href={`/employees/${e.id}/edit`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          Edit
                        </Link>
                      )}
                    </div>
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