"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  ClipboardCheck,
  Laptop,
  UserMinus,
  FileBarChart,
  Menu,
  X,
  Briefcase,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["HR", "IT", "MANAGER"] },
  { href: "/employees", label: "Employees", icon: Users, roles: ["HR", "MANAGER"] },
  { href: "/departments", label: "Departments", icon: Building2, roles: ["HR"] },
  { href: "/onboarding", label: "Onboarding", icon: ClipboardCheck, roles: ["HR", "IT", "MANAGER"] },
  { href: "/assets", label: "IT Assets", icon: Laptop, roles: ["HR", "IT"] },
  { href: "/offboarding", label: "Offboarding", icon: UserMinus, roles: ["HR", "IT", "MANAGER"] },
  { href: "/reports", label: "Reports", icon: FileBarChart, roles: ["HR", "IT"] },
];

const roleLabel = { HR: "HR Admin", IT: "IT Admin", MANAGER: "Manager" };

function initials(name = "") {
  const letters = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
  return letters || "U";
}

function Avatar({ name, className = "" }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${className}`}
      style={{
        background: "linear-gradient(135deg, var(--brand-from), var(--brand-to))",
      }}
    >
      {initials(name)}
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <div
        className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-lg"
        style={{
          background: "linear-gradient(135deg, var(--brand-from), var(--brand-to))",
        }}
      >
        <Briefcase className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-white">Onboarding Portal</p>
        <p className="text-[11px] text-slate-400">Employee lifecycle</p>
      </div>
    </div>
  );
}

export default function AppShell({ user, signOutButton, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visibleLinks = links.filter((l) => l.roles.includes(user.role));
  const current = visibleLinks.find(
    (l) => pathname === l.href || pathname.startsWith(l.href + "/")
  );

  const sidebar = (
    <div
      className="flex h-full flex-col text-slate-300"
      style={{
        background: "linear-gradient(180deg, var(--side-from) 0%, var(--side-to) 100%)",
      }}
    >
      <Brand />

      <p className="px-5 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Menu
      </p>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {visibleLinks.map((l) => {
          const active = pathname === l.href || pathname.startsWith(l.href + "/");
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {active && (
                <span
                  className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full"
                  style={{ background: "var(--brand-from)" }}
                />
              )}
              <Icon
                className={`h-4 w-4 ${
                  active ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                }`}
              />
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <Avatar name={user.name} className="h-9 w-9 text-xs" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{user.name}</p>
          <p className="text-xs text-slate-400">{roleLabel[user.role]}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 md:sticky md:top-0 md:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-primary/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 shadow-2xl">
            {sidebar}
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-md p-1 text-slate-300 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white/80 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-base font-semibold text-slate-900">
              {current?.label ?? "Portal"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-slate-500">{roleLabel[user.role]}</p>
            </div>
            <Avatar name={user.name} className="h-9 w-9 text-xs" />
            {signOutButton}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}