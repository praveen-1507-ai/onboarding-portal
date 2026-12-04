export function getOnboardingState(employee) {
  const totalTasks = employee.tasks.length;
  const doneTasks = employee.tasks.filter((t) => t.status === "DONE").length;
  const totalDocs = employee.documents.length;
  const verifiedDocs = employee.documents.filter(
    (d) => d.status === "VERIFIED"
  ).length;
  const activeAssets = employee.allocations.filter((a) => !a.returnedOn).length;

  const checks = {
    tasks: totalTasks > 0 && doneTasks === totalTasks,
    documents: totalDocs > 0 && verifiedDocs === totalDocs,
    assets: activeAssets > 0,
  };

  let stage = "IN_PROGRESS";
  if (employee.status !== "ONBOARDING") stage = "COMPLETED";
  else if (doneTasks === 0 && verifiedDocs === 0 && activeAssets === 0)
    stage = "PENDING";

  return {
    totalTasks,
    doneTasks,
    totalDocs,
    verifiedDocs,
    activeAssets,
    percent: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0,
    checks,
    ready: checks.tasks && checks.documents && checks.assets,
    stage,
  };
}

export const stageLabel = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

export const stageStyles = {
  PENDING: "border-slate-300 bg-slate-100 text-slate-600",
  IN_PROGRESS: "border-amber-300 bg-amber-50 text-amber-700",
  COMPLETED: "border-green-300 bg-green-50 text-green-700",
};