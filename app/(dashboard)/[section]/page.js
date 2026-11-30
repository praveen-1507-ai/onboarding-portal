import { notFound } from "next/navigation";

const titles = {
  employees: "Employees",
  departments: "Departments & Designations",
  onboarding: "Onboarding",
  assets: "IT Assets",
  offboarding: "Offboarding",
  reports: "Reports",
};

export default async function PlaceholderPage({ params }) {
  const { section } = await params;
  const title = titles[section];
  if (!title) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600">
        This page will be built in the next phase.
      </p>
    </div>
  );
}