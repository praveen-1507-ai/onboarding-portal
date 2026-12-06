"use client";

import { useRef } from "react";

const BASE_X = 8;
const BASE_Y = -16;

export default function Tilt({ children, className = "" }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);

  function onMove(e) {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const r = wrap.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.style.setProperty("--ry", `${(BASE_Y + x * 16).toFixed(2)}deg`);
    stage.style.setProperty("--rx", `${(BASE_X - y * 14).toFixed(2)}deg`);
  }

  function onLeave() {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--ry", `${BASE_Y}deg`);
    stage.style.setProperty("--rx", `${BASE_X}deg`);
  }

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`fx-scene ${className}`}
    >
      <div ref={stageRef} className="fx-stage">
        {children}
      </div>
    </div>
  );
}