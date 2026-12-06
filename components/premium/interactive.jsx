"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import FxButton, { fxClass } from "./button";
import Contour from "./contour";

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);

  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className="fx-card overflow-hidden">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`acc-${i}`}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-white"
            >
              {it.q}
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 transition-transform duration-300 ${
                  isOpen ? "rotate-45 bg-white/25" : ""
                }`}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            <div id={`acc-${i}`} className="fx-acc-panel" data-open={isOpen}>
              <div>
                <p className="fx-t-body px-6 pb-6">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FlowToggle({ flows }) {
  const [key, setKey] = useState(flows[0].key);
  const flow = flows.find((f) => f.key === key) ?? flows[0];

  return (
    <div>
      <div role="tablist" aria-label="Workflow" className="mx-auto flex w-fit flex-wrap justify-center gap-4 rounded-full p-2">
        {flows.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={key === f.key}
            data-active={key === f.key}
            data-tone={f.tone}
            onClick={() => setKey(f.key)}
            className={fxClass({ variant: "neu", size: "lg" })}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ol
        key={flow.key}
        data-tone={flow.tone}
        className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {flow.steps.map((s, i) => (
          <li
            key={s.title}
            className="fx-card fx-card-hover p-6"
            style={{ animation: `fx-fade-up .6s ${i * 70}ms cubic-bezier(.2,.8,.2,1) both` }}
          >
            <p className="fx-flow-num">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="fx-t-h3 mt-3">{s.title}</h3>
            <p className="fx-t-small mt-1">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function FeatureTabs({ tabs }) {
  const [key, setKey] = useState(tabs[0].key);
  const tab = tabs.find((t) => t.key === key) ?? tabs[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
      <div
        role="tablist"
        aria-orientation="vertical"
        className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === key}
            aria-controls="role-panel"
            data-tone={t.tone}
            onClick={() => setKey(t.key)}
            className={`fx-tab ${t.key === key ? "is-on" : ""}`}
          >
            <span className="fx-tab-icon">{t.icon}</span>
            <span>
              <span className="block text-sm font-semibold">{t.label}</span>
              <span className="block text-xs text-slate-400">{t.tagline}</span>
            </span>
          </button>
        ))}
      </div>

      <div
        id="role-panel"
        role="tabpanel"
        key={tab.key}
        className="fx-card relative overflow-hidden p-8 sm:p-10"
        style={{ animation: "fx-fade-up .5s cubic-bezier(.2,.8,.2,1) both" }}
      >
        <Contour
          id={`tab-${tab.key}`}
          rings={10}
          size={420}
          seed={tab.seed}
          colors={tab.colors}
          className="pointer-events-none absolute -right-20 -top-24 w-[380px] max-w-none opacity-60"
        />
        <div className="relative max-w-xl">
          <h3 className="fx-t-h2">{tab.title}</h3>
          <p className="fx-t-lead mt-3">{tab.text}</p>
          <ul className="mt-6 space-y-3">
            {tab.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <FxButton href="/login" native variant="elevated" tone={tab.tone} arrow>
              Try the {tab.label} view
            </FxButton>
          </div>
        </div>
      </div>
    </div>
  );
}