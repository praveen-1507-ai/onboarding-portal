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
  UserPlus,
  FileBarChart,
  Menu,
  X,
  Briefcase,
  ArrowUp,
} from "lucide-react";
import { DropdownButton, FloatingActions } from "@/components/premium/expandables";
import PageBanner from "@/components/premium/page-banner";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, color: "#60a5fa", roles: ["HR", "IT", "MANAGER"] },
  { href: "/employees", label: "Employees", icon: Users, color: "#22d3ee", roles: ["HR", "MANAGER"] },
  { href: "/departments", label: "Departments", icon: Building2, color: "#a78bfa", roles: ["HR"] },
  { href: "/onboarding", label: "Onboarding", icon: ClipboardCheck, color: "#34d399", roles: ["HR", "IT", "MANAGER"] },
  { href: "/assets", label: "IT Assets", icon: Laptop, color: "#fbbf24", roles: ["HR", "IT"] },
  { href: "/offboarding", label: "Offboarding", icon: UserMinus, color: "#fb923c", roles: ["HR", "IT", "MANAGER"] },
  { href: "/reports", label: "Reports", icon: FileBarChart, color: "#bef264", roles: ["HR", "IT"] },
];

const quickActions = {
  HR: [
    { label: "Add employee", href: "/employees/new", tone: "emerald", icon: <UserPlus className="h-4 w-4" /> },
    { label: "Initiate exit", href: "/offboarding/new", tone: "orange", icon: <UserMinus className="h-4 w-4" /> },
    { label: "IT assets", href: "/assets", tone: "amber", icon: <Laptop className="h-4 w-4" /> },
  ],
  IT: [
    { label: "IT assets", href: "/assets", tone: "amber", icon: <Laptop className="h-4 w-4" /> },
    { label: "Offboarding", href: "/offboarding", tone: "orange", icon: <UserMinus className="h-4 w-4" /> },
  ],
  MANAGER: [
    { label: "Initiate exit", href: "/offboarding/new", tone: "orange", icon: <UserMinus className="h-4 w-4" /> },
    { label: "Onboarding", href: "/onboarding", tone: "emerald", icon: <ClipboardCheck className="h-4 w-4" /> },
  ],
};

const roleLabel = { HR: "HR Admin", IT: "IT Admin", MANAGER: "Manager" };

function initials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "U"
  );
}

export default function AppShell({ user, signOutButton, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visible = links.filter((l) => l.roles.includes(user.role));
  const isActive = (l) => pathname === l.href || pathname.startsWith(l.href + "/");
  const current = visible.find(isActive);

  const sidebar = (
    <div className="flex h-full flex-col border-r border-white/10 bg-[#08080a]/85 backdrop-blur-2xl">
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="fx-icon-chip !h-10 !w-10 !rounded-xl" data-tone="light">
          <Briefcase className="h-5 w-5" />
        </span>
        <div className="leading-tight">
          <p className="fx-display text-sm font-bold text-white">Onboarding Portal</p>
          <p className="text-[11px] text-[#82828b]">Employee lifecycle</p>
        </div>
      </div>

      <p className="fx-t-caption px-5 pb-2 pt-3">Menu</p>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main">
        {visible.map((l) => {
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(l) ? "page" : undefined}
              className="fx-navlink"
            >
              <Icon className="h-4 w-4" style={{ color: l.color }} />
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
        <span className="fx-avatar !h-9 !w-9 !text-xs">{initials(user.name)}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="text-xs text-[#82828b]">{roleLabel[user.role]}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fx-app flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 md:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 shadow-2xl">
            {sidebar}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-full p-2 text-slate-300 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#050506]/70 px-4 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-full p-2 text-slate-200 hover:bg-white/10 md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="fx-display text-base font-semibold text-white">
              {current?.label ?? "Portal"}
            </h2>
          </div>

          <DropdownButton
            label={user.name}
            icon={<span className="fx-avatar">{initials(user.name)}</span>}
            variant="glass"
            tone="slate"
            size="sm"
            align="right"
            hideLabelOnMobile
          >
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-[#82828b]">
                {roleLabel[user.role]}
                {user.email ? ` · ${user.email}` : ""}
              </p>
            </div>
            <div className="mt-1 border-t border-white/10 p-2">{signOutButton}</div>
          </DropdownButton>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {!pathname.startsWith("/dashboard") && <PageBanner pathname={pathname} />}
            {children}
          </div>
        </main>
      </div>

      <FloatingActions
        items={[
          ...(quickActions[user.role] ?? []),
          { label: "Back to top", action: "top", tone: "slate", icon: <ArrowUp className="h-4 w-4" /> },
        ]}
      />
    </div>
  );
}