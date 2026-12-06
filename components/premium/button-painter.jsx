"use client";

import { useEffect } from "react";

/* Label of a button decides its colour tone. The first match wins. */
const RULES = [
  [/reject|delete|remove|sign ?out|log ?out|deny|revoke/i, "rose"],
  [/\b(cancel|close|back|reset|clear|dismiss)\b/i, "slate"],
  [/export|download|csv|return/i, "lime"],
  [/initiate|\bexit\b|offboard/i, "orange"],
  [/upload/i, "pink"],
  [/\bedit\b|assign/i, "violet"],
  [/filter|search|apply/i, "amber"],
  [/\b(open|view|details|see)\b/i, "cyan"],
  [/approve|verify|complete|grant|save|submit|confirm|create|\badd\b|allocate|start|finish|send/i, "emerald"],
];

function toneFor(label) {
  for (const [pattern, tone] of RULES) {
    if (pattern.test(label)) return tone;
  }
  return "blue";
}

function paint() {
  document.querySelectorAll("a.inline-flex, button.inline-flex").forEach((el) => {
    if (/\bfx-/.test(el.className)) return;
    const label = (el.getAttribute("aria-label") || el.textContent || "").trim();
    if (!label || el.dataset.toneSrc === label) return;
    el.dataset.toneSrc = label;
    el.dataset.tone = toneFor(label);
  });
}

export default function ButtonPainter() {
  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    };

    paint();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}