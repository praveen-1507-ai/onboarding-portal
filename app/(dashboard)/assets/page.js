import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ASSET_TYPES } from "@/lib/assets";
import { formatDate } from "@/lib/format";
import AssetsInventory from "@/components/assets-inventory";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const selectClass =
  "h-9 rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

export default async function AssetsPage({ searchParams }) {
  const session = await auth();
  const role = session?.user?.role;
  if (role !== "HR" && role !== "IT") redirect("/dashboard");

  const sp = await searchParams;
  const view = sp.view === "history" ? "history" : "inventory";
  const q = (sp.q ?? "").toString().trim();
  const type = (sp.type ?? "").toString();
  const rawStatus = (sp.status ?? "").toString();

  const statusOptions =
    view === "history"
      ? [
          ["ALLOCATED", "Allocated"],
          ["RETURNED", "Returned"],
        ]
      : [
          ["AVAILABLE", "Available"],
          ["ALLOCATED", "Allocated"],
        ];
  const status = statusOptions.some(([v]) => v === rawStatus) ? rawStatus : "";

  const [total, available, allocated] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.count({ where: { status: "AVAILABLE" } }),
    prisma.asset.count({ where: { status: "ALLOCATED" } }),
  ]);

  let inventoryData = [];
  let employees = [];
  let history = [];

  if (view === "inventory") {
    const where = {};
    if (q) where.serialNo = { contains: q, mode: "insensitive" };
    if (ASSET_TYPES.includes(type)) where.type = type;
    if (status) where.status = status;

    const [assets, employeeRows] = await Promise.all([
      prisma.asset.findMany({
        where,
        orderBy: [{ type: "asc" }, { serialNo: "asc" }],
        include: {
          allocations: {
            where: { returnedOn: null },
            include: { employee: { select: { name: true } } },
            take: 1,
          },
        },
      }),
      prisma.employee.findMany({
        where: { status: { in: ["ONBOARDING", "ACTIVE"] } },
        orderBy: { name: "asc" },
        select: { id: true, name: true, department: { select: { name: true } } },
      }),
    ]);

    inventoryData = assets.map((a) => ({
      id: a.id,
      type: a.type,
      serialNo: a.serialNo,
      status: a.status,
      assignedTo: a.allocations[0]?.employee.name ?? null,
      since: a.allocations[0] ? a.allocations[0].allocatedOn.toISOString() : null,
    }));
    employees = employeeRows.map((e) => ({
      id: e.id,
      name: e.name,
      department: e.department.name,
    }));
  } else {
    const where = {};
    if (q) {
      where.OR = [
        { employee: { name: { contains: q, mode: "insensitive" } } },
        { asset: { serialNo: { contains: q, mode: "insensitive" } } },
      ];
    }
    if (ASSET_TYPES.includes(type)) where.asset = { type };
    if (status === "ALLOCATED") where.returnedOn = null;
    if (status === "RETURNED") where.returnedOn = { not: null };

    history = await prisma.assetAllocation.findMany({
      where,
      orderBy: { allocatedOn: "desc" },
      include: {
        asset: true,
        employee: { select: { name: true, department: { select: { name: true } } } },
      },
    });
  }

  const cards = [
    { title: "Total Assets", value: total },
    { title: "Available", value: available },
    { title: "Allocated", value: allocated },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">IT Assets</h1>
        <p className="text-sm text-slate-600">
          Manage laptops, access cards and other equipment.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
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

      <div className="flex gap-2">
        <Link
          href="/assets"
          className={buttonVariants({
            variant: view === "inventory" ? "default" : "outline",
            size: "sm",
          })}
        >
          Inventory
        </Link>
        <Link
          href="/assets?view=history"
          className={buttonVariants({
            variant: view === "history" ? "default" : "outline",
            size: "sm",
          })}
        >
          Allocation History
        </Link>
      </div>

      <form method="get" className="flex flex-wrap gap-3">
        <input type="hidden" name="view" value={view} />
        <Input
          name="q"
          defaultValue={q}
          placeholder={view === "history" ? "Search employee or serial no" : "Search serial no"}
          className="w-full sm:w-64"
        />
        <select name="type" defaultValue={type} className={selectClass}>
          <option value="">All types</option>
          {ASSET_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} className={selectClass}>
          <option value="">All statuses</option>
          {statusOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit">Filter</Button>
        <Link
          href={view === "history" ? "/assets?view=history" : "/assets"}
          className={buttonVariants({ variant: "outline" })}
        >
          Reset
        </Link>
      </form>

      {view === "inventory" ? (
        <AssetsInventory assets={inventoryData} employees={employees} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Allocated On</TableHead>
                  <TableHead>Returned On</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-slate-500">
                      No allocation records found.
                    </TableCell>
                  </TableRow>
                )}
                {history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell>
                      <p className="font-medium">{h.asset.type}</p>
                      <p className="text-xs text-slate-500">{h.asset.serialNo}</p>
                    </TableCell>
                    <TableCell>
                      <p>{h.employee.name}</p>
                      <p className="text-xs text-slate-500">
                        {h.employee.department.name}
                      </p>
                    </TableCell>
                    <TableCell>{formatDate(h.allocatedOn)}</TableCell>
                    <TableCell>
                      {h.returnedOn ? formatDate(h.returnedOn) : "-"}
                    </TableCell>
                    <TableCell>
                      {h.returnedOn ? (
                        <Badge
                          variant="outline"
                          className="border-slate-300 bg-slate-100 text-slate-600"
                        >
                          Returned{h.returnVerified ? " (verified)" : ""}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-amber-300 bg-amber-50 text-amber-700"
                        >
                          Allocated
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}