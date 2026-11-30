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

export default function AppShell({ user, signOutButton, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const visibleLinks = links.filter((l) => l.roles.includes(user.role));

  const nav = (
    <nav className="flex-1 space-y-1 p-3">
      {visibleLinks.map((l) => {
        const active = pathname === l.href || pathname.startsWith(l.href + "/");
        const Icon = l.icon;
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icon className="h-4 w-4" />
            {l.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-white md:flex">
        <div className="border-b p-4 text-lg font-semibold">Onboarding Portal</div>
        {nav}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col bg-white">
            <div className="flex items-center justify-between border-b p-4">
              <span className="text-lg font-semibold">Onboarding Portal</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="flex items-center justify-between border-b bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-medium md:hidden">Onboarding Portal</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm leading-tight">
              <p className="font-medium">{user.name}</p>
              <p className="text-xs text-slate-500">{roleLabel[user.role]}</p>
            </div>
            {signOutButton}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}