import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import {
  getExitSummary,
  currentStepLabel,
  exitStatusLabel,
} from "@/lib/offboarding";
import ReportTable from "@/components/report-table";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const reportTypes = [
  { value: "allocations", label: "Asset Allocation" },
  { value: "returns", label: "Asset Returns" },
  { value: "offboarding", label: "Offboarding Status" },
];

const statusOptionsByType = {
  allocations: [
    ["ALLOCATED", "Allocated"],
    ["RETURNED", "Returned"],
  ],
  returns: [],
  offboarding: [
    ["PENDING", "Pending approval"],
    ["APPROVED", "In progress"],
    ["COMPLETED", "Completed"],
    ["REJECTED", "Rejected"],
  ],
};

const selectClass =
  "h-9 rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

export default async function ReportsPage({ searchParams }) {
  const session = await auth();
  const role = session?.user?.role;
  if (role !== "HR" && role !== "IT") redirect("/dashboard");

  const sp = await searchParams;
  const type = reportTypes.some((r) => r.value === sp.type)
    ? sp.type
    : "allocations";
  const q = (sp.q ?? "").toString().trim();
  const rawStatus = (sp.status ?? "").toString();

  const statusOptions = statusOptionsByType[type];
  const status = statusOptions.some(([v]) => v === rawStatus) ? rawStatus : "";

  let columns = [];
  let rows = [];

  if (type === "allocations" || type === "returns") {
    const where = {};
    if (type === "returns") where.returnedOn = { not: null };
    if (q) {
      where.OR = [
        { employee: { name: { contains: q, mode: "insensitive" } } },
        { asset: { serialNo: { contains: q, mode: "insensitive" } } },
      ];
    }
    if (type === "allocations") {
      if (status === "ALLOCATED") where.returnedOn = null;
      if (status === "RETURNED") where.returnedOn = { not: null };
    }

    const data = await prisma.assetAllocation.findMany({
      where,
      orderBy: type === "returns" ? { returnedOn: "desc" } : { allocatedOn: "desc" },
      include: {
        asset: true,
        employee: { include: { department: true } },
      },
    });

    if (type === "allocations") {
      columns = [
        { key: "assetType", label: "Asset Type" },
        { key: "serialNo", label: "Serial No" },
        { key: "employee", label: "Employee" },
        { key: "department", label: "Department" },
        { key: "allocatedOn", label: "Allocated On" },
        { key: "returnedOn", label: "Returned On" },
        { key: "status", label: "Status" },
      ];
      rows = data.map((a) => ({
        id: a.id,
        assetType: a.asset.type,
        serialNo: a.asset.serialNo,
        employee: a.employee.name,
        department: a.employee.department.name,
        allocatedOn: formatDate(a.allocatedOn),
        returnedOn: a.returnedOn ? formatDate(a.returnedOn) : "-",
        status: a.returnedOn ? "Returned" : "Allocated",
      }));
    } else {
      columns = [
        { key: "assetType", label: "Asset Type" },
        { key: "serialNo", label: "Serial No" },
        { key: "employee", label: "Employee" },
        { key: "department", label: "Department" },
        { key: "allocatedOn", label: "Allocated On" },
        { key: "returnedOn", label: "Returned On" },
        { key: "verified", label: "Return Verified" },
      ];
      rows = data.map((a) => ({
        id: a.id,
        assetType: a.asset.type,
        serialNo: a.asset.serialNo,
        employee: a.employee.name,
        department: a.employee.department.name,
        allocatedOn: formatDate(a.allocatedOn),
        returnedOn: formatDate(a.returnedOn),
        verified: a.returnVerified ? "Yes" : "No",
      }));
    }
  } else {
    const where = {};
    if (q) where.employee = { name: { contains: q, mode: "insensitive" } };
    if (status) where.status = status;

    const data = await prisma.exitRequest.findMany({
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

    columns = [
      { key: "employee", label: "Employee" },
      { key: "department", label: "Department" },
      { key: "lastWorkingDay", label: "Last Working Day" },
      { key: "status", label: "Status" },
      { key: "step", label: "Current Step" },
      { key: "reason", label: "Reason" },
    ];
    rows = data.map((r) => {
      const summary = getExitSummary(r, r.employee.allocations);
      return {
        id: r.id,
        employee: r.employee.name,
        department: r.employee.department.name,
        lastWorkingDay: formatDate(r.lastWorkingDay),
        status: exitStatusLabel[r.status],
        step: currentStepLabel(r.status, summary),
        reason: r.reason,
      };
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="text-sm text-slate-600">
          View asset and offboarding reports and export them as CSV files.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {reportTypes.map((r) => (
          <Link
            key={r.value}
            href={`/reports?type=${r.value}`}
            className={buttonVariants({
              variant: type === r.value ? "default" : "outline",
              size: "sm",
            })}
          >
            {r.label}
          </Link>
        ))}
      </div>

      <form method="get" className="flex flex-wrap gap-3">
        <input type="hidden" name="type" value={type} />
        <Input
          name="q"
          defaultValue={q}
          placeholder={
            type === "offboarding" ? "Search employee" : "Search employee or serial no"
          }
          className="w-full sm:w-64"
        />
        {statusOptions.length > 0 && (
          <select name="status" defaultValue={status} className={selectClass}>
            <option value="">All statuses</option>
            {statusOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
        <Button type="submit">Filter</Button>
        <Link
          href={`/reports?type=${type}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Reset
        </Link>
      </form>

      <ReportTable columns={columns} rows={rows} filename={`${type}-report`} />
    </div>
  );
}