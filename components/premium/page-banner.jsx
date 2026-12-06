"use client";

import Art from "./art";

const BANNERS = {
  employees: {
    kicker: "Employees",
    title: "Your people, organised",
    text: "Profiles, departments and status for everyone in the company.",
    art: "team",
    rgb: "6 182 212",
    color: "#22d3ee",
  },
  departments: {
    kicker: "Departments",
    title: "Structure that scales",
    text: "Departments and designations keep every role clear.",
    art: "team",
    rgb: "139 92 246",
    color: "#a78bfa",
  },
  onboarding: {
    kicker: "Onboarding",
    title: "Welcome new joiners the right way",
    text: "Checklists, documents and equipment, ready from day one.",
    art: "onboarding",
    rgb: "16 185 129",
    color: "#34d399",
  },
  assets: {
    kicker: "IT Assets",
    title: "Every device accounted for",
    text: "Allocate on day one, verify the return on the last.",
    art: "assets",
    rgb: "245 158 11",
    color: "#fbbf24",
  },
  offboarding: {
    kicker: "Offboarding",
    title: "Say goodbye smoothly",
    text: "Approvals, access removal, asset returns and clearance in one flow.",
    art: "offboarding",
    rgb: "249 115 22",
    color: "#fb923c",
  },
  reports: {
    kicker: "Reports",
    title: "Insights you can export",
    text: "Asset and offboarding reports, ready as CSV files.",
    art: "reports",
    rgb: "132 204 22",
    color: "#bef264",
  },
};

export default function PageBanner({ pathname }) {
  const parts = pathname.split("/").filter(Boolean);
  const cfg = BANNERS[parts[0]];
  if (!cfg) return null;

  const compact = parts.length > 1;

  return (
    <section
      className={`fx-banner ${compact ? "fx-banner-compact" : ""}`}
      style={{ "--banner-rgb": cfg.rgb }}
    >
      <div className="min-w-0">
        <p className="fx-t-caption" style={{ color: cfg.color }}>
          {cfg.kicker}
        </p>
        <p className="fx-banner-title">{cfg.title}</p>
        {!compact && <p className="fx-t-small">{cfg.text}</p>}
      </div>
      <div className="fx-banner-art" aria-hidden="true">
        <Art name={cfg.art} />
      </div>
    </section>
  );
}