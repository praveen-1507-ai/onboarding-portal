export function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const statusStyles = {
  ONBOARDING: "border-amber-300 bg-amber-50 text-amber-700",
  ACTIVE: "border-green-300 bg-green-50 text-green-700",
  OFFBOARDING: "border-orange-300 bg-orange-50 text-orange-700",
  EXITED: "border-slate-300 bg-slate-100 text-slate-600",
};

export function statusLabel(status) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}