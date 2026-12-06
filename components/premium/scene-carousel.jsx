"use client";

import { useEffect, useState } from "react";
import Art from "./art";
import { fxClass } from "./button";

const SLIDES = [
  {
    key: "onboarding",
    label: "Onboarding",
    title: "Welcome new joiners",
    text: "Checklists, documents and equipment ready from day one.",
    tone: "emerald",
    color: "#34d399",
  },
  {
    key: "offboarding",
    label: "Offboarding",
    title: "Say goodbye smoothly",
    text: "Approvals, access removal and clearance in one flow.",
    tone: "orange",
    color: "#fb923c",
  },
];

export default function SceneCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="fx-card relative overflow-hidden p-4 sm:p-6">
        <div className="relative aspect-[4/3] w-full">
          {SLIDES.map((s, i) => (
            <div
              key={s.key}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-all duration-700 ${
                i === index
                  ? "scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0"
              }`}
            >
              <Art name={s.key} className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className="fx-t-caption" style={{ color: slide.color }}>
          {slide.label}
        </p>
        <p className="fx-t-h3 mt-1">{slide.title}</p>
        <p className="fx-t-small mt-1">{slide.text}</p>
      </div>

      <div className="mt-4 flex gap-2" role="tablist" aria-label="Preview">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={i === index}
            data-tone={s.tone}
            onClick={() => setIndex(i)}
            className={fxClass({ variant: i === index ? "solid" : "outline", size: "sm" })}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}