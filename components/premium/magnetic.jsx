"use client";

import { useRef } from "react";

export default function Magnetic({ children, strength = 0.2, max = 6, className = "" }) {
  const ref = useRef(null);
  const pressed = useRef(false);

  function allowed() {
    return window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)")
      .matches;
  }

  function reset() {
    if (ref.current) ref.current.style.transform = "";
  }

  function onMove(e) {
    const el = ref.current;
    if (!el || pressed.current || !allowed()) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    const x = Math.max(-max, Math.min(max, dx));
    const y = Math.max(-max, Math.min(max, dy));
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function onDown() {
    pressed.current = true;
    reset();
  }

  function onUp() {
    pressed.current = false;
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => {
        pressed.current = false;
        reset();
      }}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className={`fx-magnetic ${className}`}
    >
      {children}
    </div>
  );
}