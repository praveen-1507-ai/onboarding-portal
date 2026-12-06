function blobPath(cx, cy, radius, phase, amp, n = 84) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r =
      radius *
      (1 +
        amp * Math.sin(2 * t + phase) +
        amp * 0.7 * Math.sin(3 * t + phase * 1.6) +
        amp * 0.35 * Math.sin(5 * t + phase * 0.7));
    pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t) * 0.86]);
  }
  return (
    pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + " Z"
  );
}

export default function Contour({
  id = "contour",
  rings = 12,
  size = 560,
  seed = 0,
  className = "",
  colors = ["#22d3ee", "#6366f1", "#d946ef"],
  animate = true,
}) {
  const c = size / 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 0 20px rgba(139,92,246,0.45))" }}
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2={size} y2={size} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="0.55" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </linearGradient>
      </defs>
      {Array.from({ length: rings }, (_, i) => i + 1).map((k) => {
        const t = k / rings;
        return (
          <g
            key={k}
            className={animate ? `fx-ring ${k % 2 ? "" : "fx-ring-rev"}` : undefined}
            style={animate ? { animationDuration: `${70 + k * 9}s` } : undefined}
          >
            <path
              d={blobPath(c, c, t * size * 0.44, seed + k * 0.2, 0.05 + t * 0.07)}
              stroke={`url(#${id}-g)`}
              strokeWidth={1.4}
              strokeOpacity={0.4 + t * 0.6}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
}