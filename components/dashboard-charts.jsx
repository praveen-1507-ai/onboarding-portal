"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PALETTE = [
   "#3b82f6",
  "#34d399",
  "#fbbf24",
  "#a78bfa",
  "#fb7185",
  "#22d3ee",
  "#fb923c",
  "#bef264",
];

function ChartCard({ title, note, empty, children }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {note && <p className="text-xs text-slate-500">{note}</p>}
      </CardHeader>
      <CardContent>
        {empty ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-500">
            No data yet
          </div>
        ) : (
          <div className="h-64 w-full">{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

function PieBlock({ data, colors = PALETTE, donut = false }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={donut ? 55 : 0}
          outerRadius={85}
          paddingAngle={donut ? 3 : 1}
        >
          {data.map((d, i) => (
            <Cell key={d.name} fill={colors[i % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

function BarBlock({ data, colors = PALETTE }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={d.name} fill={colors[i % colors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function DashboardCharts({
  deptData,
  taskData,
  assetData,
  exitData,
}) {
  const hasValues = (data) => data.some((d) => d.value > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Employees by department" empty={!hasValues(deptData)}>
        <PieBlock data={deptData} />
      </ChartCard>

      <ChartCard
        title="Onboarding tasks"
        note="Pending tasks are counted for employees who are still onboarding."
        empty={!hasValues(taskData)}
      >
        <BarBlock data={taskData} colors={["#f59e0b", "#16a34a"]} />
      </ChartCard>

      {assetData && (
        <ChartCard title="Asset allocation" empty={!hasValues(assetData)}>
          <PieBlock data={assetData} donut colors={["#16a34a", "#f59e0b"]} />
        </ChartCard>
      )}

      <ChartCard title="Offboarding status" empty={!hasValues(exitData)}>
        <BarBlock
          data={exitData}
          colors={["#f59e0b", "#2563eb", "#16a34a", "#ef4444"]}
        />
      </ChartCard>
    </div>
  );
}