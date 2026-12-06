import { Check, Laptop, UserMinus, UserPlus, Users } from "lucide-react";
import Contour from "./contour";

const stats = [
  { label: "Employees", value: "128", icon: Users, tone: "bg-indigo-500/20 text-indigo-300" },
  { label: "Onboarding", value: "12", icon: UserPlus, tone: "bg-amber-500/20 text-amber-300" },
  { label: "Offboarding", value: "3", icon: UserMinus, tone: "bg-rose-500/20 text-rose-300" },
];
const bars = [38, 58, 46, 72, 54, 88, 68];
const people = [
  { name: "Arun Kumar", percent: 75 },
  { name: "Priya Sharma", percent: 42 },
];

function Floating({ className, anim, icon, tone, title, text }) {
  const Icon = icon;
  return (
    <div className={`absolute ${className}`}>
      <div className={`${anim} fx-panel flex items-center gap-3 rounded-2xl p-3 shadow-2xl shadow-black/50`}>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white">{title}</p>
          <p className="truncate text-[11px] text-slate-400">{text}</p>
        </div>
      </div>
    </div>
  );
}

export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <Contour
        id="hv"
        rings={14}
        size={620}
        className="pointer-events-none absolute left-1/2 top-1/2 w-[140%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-70"
      />

      <div className="relative aspect-[5/4]" style={{ transformStyle: "preserve-3d" }}>
        <div className="fx-panel absolute inset-x-[6%] inset-y-[8%] overflow-hidden rounded-3xl shadow-2xl shadow-indigo-900/60">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-3 text-[11px] text-slate-400">Dashboard overview</span>
          </div>
          <div className="space-y-3 p-4">
            <div className="grid grid-cols-3 gap-2.5">
              {stats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                    <span className={`mb-1.5 flex h-6 w-6 items-center justify-center rounded-md ${s.tone}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-base font-bold leading-none text-white">{s.value}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{s.label}</p>
                  </div>
                );
              })}
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="mb-2 text-[10px] text-slate-400">Onboarding tasks this week</p>
              <div className="flex h-16 items-end gap-2">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md"
                    style={{ height: `${h}%`, background: "linear-gradient(180deg,#8b5cf6,#38bdf8)" }}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {people.map((p) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-[10px] text-slate-300">{p.name}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${p.percent}%`, background: "linear-gradient(90deg,#6366f1,#a78bfa)" }}
                    />
                  </div>
                  <span className="w-8 text-right text-[10px] text-slate-400">{p.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="fx-z90 absolute -left-2 top-[10%] w-[48%]">
          <Floating
            className="inset-0 relative"
            anim="fx-float"
            icon={Check}
            tone="bg-emerald-500/20 text-emerald-300"
            title="Documents verified"
            text="ID proof · Offer letter"
          />
        </div>
        <div className="fx-z120 absolute -right-3 top-[44%] w-[50%]">
          <Floating
            className="inset-0 relative"
            anim="fx-float-b"
            icon={Laptop}
            tone="bg-sky-500/20 text-sky-300"
            title="Laptop allocated"
            text="LAP-1001 → Arun Kumar"
          />
        </div>
        <div className="fx-z60 absolute bottom-[2%] left-[8%] w-[50%]">
          <Floating
            className="inset-0 relative"
            anim="fx-float-c"
            icon={UserMinus}
            tone="bg-rose-500/20 text-rose-300"
            title="Exit approved"
            text="Waiting for IT clearance"
          />
        </div>
      </div>
    </div>
  );
}