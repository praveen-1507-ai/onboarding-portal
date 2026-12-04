import { z } from "zod";

export const exitRequestSchema = z.object({
  employeeId: z.string().min(1, "Select an employee"),
  reason: z
    .string()
    .trim()
    .min(5, "Reason must be at least 5 characters")
    .max(300, "Reason is too long (300 characters maximum)"),
  lastWorkingDay: z.string().min(1, "Last working day is required"),
});

export const IT_ITEMS = [
  "Disable email account",
  "Remove VPN access",
  "Revoke system and application access",
  "Remove from internal groups and tools",
];

export const HR_ITEMS = [
  "Conduct exit interview",
  "Settle final salary and dues",
  "Collect signed exit documents",
];

export const exitStatusLabel = {
  PENDING: "Pending approval",
  APPROVED: "In progress",
  REJECTED: "Rejected",
  COMPLETED: "Completed",
};

export const exitStatusStyles = {
  PENDING: "border-amber-300 bg-amber-50 text-amber-700",
  APPROVED: "border-blue-300 bg-blue-50 text-blue-700",
  REJECTED: "border-red-300 bg-red-50 text-red-700",
  COMPLETED: "border-green-300 bg-green-50 text-green-700",
};

export function getExitSummary(request, allocations) {
  const it = request.checklist.filter((c) => c.team === "IT");
  const hr = request.checklist.filter((c) => c.team === "HR");
  const itDone = it.filter((c) => c.done).length;
  const hrDone = hr.filter((c) => c.done).length;
  const pendingReturns = allocations.filter((a) => !a.returnedOn).length;

  const checks = {
    it: it.length > 0 && itDone === it.length,
    assets: pendingReturns === 0,
    hr: hr.length > 0 && hrDone === hr.length,
  };

  return {
    itTotal: it.length,
    itDone,
    hrTotal: hr.length,
    hrDone,
    pendingReturns,
    totalAllocations: allocations.length,
    checks,
    ready: checks.it && checks.assets && checks.hr,
  };
}

export function getExitSteps(status, summary) {
  const approved = status === "APPROVED";
  const completed = status === "COMPLETED";

  const work = (ok) => {
    if (completed) return "done";
    if (approved) return ok ? "done" : "current";
    return "pending";
  };

  let approval = "done";
  if (status === "PENDING") approval = "current";
  if (status === "REJECTED") approval = "rejected";

  let hr = "pending";
  if (completed) hr = "done";
  else if (approved && summary.checks.it && summary.checks.assets) hr = "current";

  return [
    { label: "Request", state: "done" },
    { label: "Approval", state: approval },
    { label: "IT Access", state: work(summary.checks.it) },
    { label: "Assets", state: work(summary.checks.assets) },
    { label: "HR Clearance", state: hr },
    { label: "Completed", state: completed ? "done" : "pending" },
  ];
}

export function currentStepLabel(status, summary) {
  if (status === "REJECTED") return "Rejected";
  if (status === "COMPLETED") return "Completed";
  const current = getExitSteps(status, summary)
    .filter((s) => s.state === "current")
    .map((s) => s.label);
  return current.join(" & ") || "-";
}