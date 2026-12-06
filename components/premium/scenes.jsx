function Spark({ x, y, s = 1, c = "#fbbf24" }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z"
      fill={c}
    />
  );
}

function Person({
  x = 0,
  y = 0,
  s = 1,
  shirt = "#2563eb",
  pants = "#1f2937",
  skin = "#f1c9a5",
  hair = "#18181b",
  wave = false,
  badge = false,
  box = false,
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="3" rx="36" ry="6" fill="rgba(0,0,0,0.5)" />
      <rect x="-15" y="-78" width="13" height="76" rx="6" fill={pants} />
      <rect x="2" y="-78" width="13" height="76" rx="6" fill={pants} />
      <ellipse cx="-9" cy="-2" rx="11" ry="5" fill="#0a0a0c" />
      <ellipse cx="9" cy="-2" rx="11" ry="5" fill="#0a0a0c" />
      <rect x="-38" y="-154" width="14" height="66" rx="7" fill={shirt} />
      <circle cx="-31" cy="-86" r="7" fill={skin} />
      <rect x="-24" y="-158" width="48" height="86" rx="16" fill={shirt} />
      {badge && (
        <g>
          <path d="M-7 -158 L0 -126 L7 -158" stroke="#e4e4e7" strokeWidth="2" fill="none" />
          <rect x="-9" y="-126" width="18" height="22" rx="3" fill="#fafafa" />
          <rect x="-6" y="-122" width="12" height="6" rx="1.5" fill="#10b981" />
          <rect x="-6" y="-112" width="12" height="2" rx="1" fill="#a1a1aa" />
        </g>
      )}
      {wave ? (
        <g transform="rotate(-140 30 -150)">
          <rect x="24" y="-154" width="14" height="66" rx="7" fill={shirt} />
          <circle cx="31" cy="-86" r="7" fill={skin} />
        </g>
      ) : (
        <g>
          <rect x="24" y="-154" width="14" height="66" rx="7" fill={shirt} />
          <circle cx="31" cy="-86" r="7" fill={skin} />
        </g>
      )}
      {box && (
        <g>
          <path d="M-22 -122 Q-27 -146 -17 -150 Q-8 -144 -12 -122 Z" fill="#16a34a" />
          <rect x="8" y="-140" width="24" height="20" rx="3" fill="#3f3f46" />
          <rect x="-34" y="-122" width="68" height="46" rx="5" fill="#b8793a" />
          <rect x="-34" y="-122" width="68" height="10" rx="4" fill="#d19a58" />
          <rect x="-6" y="-122" width="12" height="46" fill="#e5c08a" opacity="0.85" />
          <circle cx="-34" cy="-100" r="7" fill={skin} />
          <circle cx="34" cy="-100" r="7" fill={skin} />
        </g>
      )}
      <rect x="-6" y="-166" width="12" height="14" rx="4" fill={skin} />
      <circle cx="0" cy="-184" r="22" fill={skin} />
      <path d="M-23 -188 C-22 -212 22 -212 23 -188 C16 -200 -14 -200 -23 -188 Z" fill={hair} />
      <circle cx="-7" cy="-184" r="2" fill="#2a2a2a" />
      <circle cx="7" cy="-184" r="2" fill="#2a2a2a" />
      <path d="M-6 -176 Q0 -171 6 -176" stroke="#8a4b2a" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}

const CARD_FILL = "rgba(255,255,255,0.07)";
const CARD_STROKE = "rgba(255,255,255,0.15)";

/* ---------------- Onboarding ---------------- */
export function OnboardingScene({ className = "" }) {
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="A new employee being welcomed on the first day">
      <defs>
        <radialGradient id="ob-glow" cx="50%" cy="55%" r="55%">
          <stop offset="0" stopColor="#10b981" stopOpacity="0.28" />
          <stop offset="1" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ob-avatar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34d399" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="ob-bar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#34d399" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="ob-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
      </defs>

      <ellipse cx="240" cy="190" rx="220" ry="165" fill="url(#ob-glow)" />
      <ellipse cx="240" cy="322" rx="210" ry="16" fill="rgba(255,255,255,0.05)" />

      {/* desk and laptop */}
      <rect x="36" y="262" width="214" height="12" rx="6" fill="#2b2b30" />
      <rect x="52" y="274" width="10" height="46" rx="3" fill="#1c1c20" />
      <rect x="224" y="274" width="10" height="46" rx="3" fill="#1c1c20" />
      <rect x="82" y="254" width="124" height="9" rx="4" fill="#3b3b42" />
      <rect x="94" y="176" width="100" height="78" rx="7" fill="#0f0f12" stroke="#45454d" strokeWidth="2" />
      <rect x="104" y="188" width="52" height="6" rx="3" fill="#34d399" />
      <rect x="104" y="201" width="76" height="4" rx="2" fill="#52525b" />
      <rect x="104" y="211" width="60" height="4" rx="2" fill="#52525b" />
      <circle cx="170" cy="234" r="10" fill="#10b981" />
      <path d="M165 234 l4 4 l8 -9" stroke="#04130c" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="218" y="240" width="16" height="22" rx="4" fill="#fbbf24" />

      <Person x={338} y={318} s={0.95} shirt="#2563eb" wave badge />

      {/* welcome card */}
      <g className="fx-float-b">
        <g transform="translate(24 28)">
          <rect width="176" height="58" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="30" cy="29" r="15" fill="url(#ob-avatar)" />
          <circle cx="30" cy="25" r="5" fill="#fff" fillOpacity="0.92" />
          <path d="M20 38 Q30 28 40 38 Z" fill="#fff" fillOpacity="0.92" />
          <text x="54" y="26" fontSize="13" fontWeight="700" fill="#fafafa">Welcome aboard!</text>
          <text x="54" y="43" fontSize="10.5" fill="#a1a1aa">Day 1 · Engineering</text>
        </g>
      </g>

      {/* checklist card */}
      <g className="fx-float">
        <g transform="translate(206 18)">
          <rect width="150" height="96" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <text x="14" y="22" fontSize="11" fontWeight="700" fill="#fafafa">Onboarding checklist</text>
          <rect x="14" y="30" width="12" height="12" rx="3" fill="#10b981" />
          <path d="M17 36 l3 3 l5 -6" stroke="#03140d" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="34" y="40" fontSize="10" fill="#d4d4d8">Documents verified</text>
          <rect x="14" y="48" width="12" height="12" rx="3" fill="#10b981" />
          <path d="M17 54 l3 3 l5 -6" stroke="#03140d" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="34" y="58" fontSize="10" fill="#d4d4d8">Laptop allocated</text>
          <rect x="14" y="66" width="12" height="12" rx="3" fill="none" stroke="rgba(255,255,255,0.35)" />
          <text x="34" y="76" fontSize="10" fill="#a1a1aa">Team introduction</text>
          <rect x="14" y="84" width="122" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
          <rect x="14" y="84" width="81" height="5" rx="2.5" fill="url(#ob-bar)" />
        </g>
      </g>

      {/* access card */}
      <g className="fx-float-c">
        <g transform="translate(40 104) rotate(-8)">
          <rect width="96" height="60" rx="10" fill="url(#ob-card)" />
          <rect x="12" y="14" width="22" height="16" rx="3" fill="rgba(255,255,255,0.75)" />
          <text x="56" y="26" fontSize="9" fontWeight="800" fill="#1c1002" letterSpacing="1">ACCESS</text>
          <rect x="12" y="40" width="50" height="5" rx="2.5" fill="rgba(20,10,0,0.55)" />
          <rect x="12" y="49" width="30" height="4" rx="2" fill="rgba(20,10,0,0.35)" />
        </g>
      </g>

      <Spark x={440} y={70} s={1.1} />
      <Spark x={300} y={150} s={0.7} c="#34d399" />
      <Spark x={226} y={150} s={0.8} c="#67e8f9" />
    </svg>
  );
}

/* ---------------- Offboarding ---------------- */
export function OffboardingScene({ className = "" }) {
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="An employee leaving through the exit door after clearance">
      <defs>
        <radialGradient id="off-glow" cx="55%" cy="55%" r="55%">
          <stop offset="0" stopColor="#f97316" stopOpacity="0.26" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="off-light" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fb923c" stopOpacity="0.65" />
          <stop offset="1" stopColor="#fb923c" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      <ellipse cx="250" cy="190" rx="225" ry="165" fill="url(#off-glow)" />
      <ellipse cx="240" cy="322" rx="210" ry="16" fill="rgba(255,255,255,0.05)" />

      {/* door */}
      <rect x="350" y="112" width="100" height="208" rx="10" fill="#141417" stroke="#44444c" strokeWidth="3" />
      <rect x="358" y="120" width="84" height="192" rx="4" fill="url(#off-light)" />
      <path d="M358 120 L394 136 L394 296 L358 312 Z" fill="#26262c" stroke="#52525b" strokeWidth="2" />
      <circle cx="387" cy="216" r="3.5" fill="#fbbf24" />
      <rect x="372" y="78" width="56" height="24" rx="7" fill="#10b981" />
      <text x="400" y="95" textAnchor="middle" fontSize="13" fontWeight="800" fill="#03140d" letterSpacing="2">EXIT</text>

      {/* direction */}
      <path d="M304 300 L336 300" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" />
      <path d="M332 292 L344 300 L332 308" fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <Person x={262} y={318} s={0.95} shirt="#7c3aed" pants="#27272a" box />

      <g className="fx-float">
        <g transform="translate(24 30)">
          <rect width="176" height="52" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="28" cy="26" r="14" fill="#10b981" />
          <path d="M21 26 l5 5 l9 -11" stroke="#03140d" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="52" y="24" fontSize="13" fontWeight="700" fill="#fafafa">Exit approved</text>
          <text x="52" y="40" fontSize="10.5" fill="#a1a1aa">Manager · today</text>
        </g>
      </g>
      <g className="fx-float-b">
        <g transform="translate(24 92)">
          <rect width="176" height="52" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <rect x="14" y="12" width="28" height="28" rx="8" fill="rgba(34,211,238,0.18)" />
          <rect x="20" y="18" width="16" height="10" rx="2" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <rect x="17" y="31" width="22" height="3" rx="1.5" fill="#22d3ee" />
          <text x="52" y="24" fontSize="13" fontWeight="700" fill="#fafafa">Assets returned</text>
          <text x="52" y="40" fontSize="10.5" fill="#a1a1aa">LAP-1001 verified</text>
        </g>
      </g>
      <g className="fx-float-c">
        <g transform="translate(24 154)">
          <rect width="176" height="52" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <path d="M28 10 L40 15 V26 C40 33 34 37 28 40 C22 37 16 33 16 26 V15 Z" fill="rgba(251,191,36,0.2)" stroke="#fbbf24" strokeWidth="2" />
          <path d="M22 25 l4 4 l8 -9" stroke="#fbbf24" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="52" y="24" fontSize="13" fontWeight="700" fill="#fafafa">HR clearance</text>
          <text x="52" y="40" fontSize="10.5" fill="#a1a1aa">Ready to grant</text>
        </g>
      </g>

      <Spark x={440} y={46} s={0.9} c="#fb923c" />
      <Spark x={210} y={250} s={0.7} c="#fbbf24" />
    </svg>
  );
}

/* ---------------- IT assets ---------------- */
export function AssetsScene({ className = "" }) {
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Laptop, access card and phone allocated to employees">
      <defs>
        <radialGradient id="as-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0" stopColor="#f59e0b" stopOpacity="0.24" />
          <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="as-bar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="as-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
        <linearGradient id="as-phone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      <ellipse cx="240" cy="180" rx="225" ry="160" fill="url(#as-glow)" />
      <ellipse cx="240" cy="318" rx="190" ry="14" fill="rgba(255,255,255,0.05)" />

      {/* laptop */}
      <rect x="140" y="64" width="200" height="132" rx="12" fill="#0f0f12" stroke="#45454d" strokeWidth="3" />
      <circle cx="158" cy="80" r="3" fill="#fb7185" />
      <circle cx="170" cy="80" r="3" fill="#fbbf24" />
      <circle cx="182" cy="80" r="3" fill="#34d399" />
      {[0, 1, 2, 3, 4].map((i) => {
        const h = [40, 62, 48, 76, 56][i];
        return <rect key={i} x={160 + i * 26} y={172 - h} width="18" height={h} rx="4" fill="url(#as-bar)" />;
      })}
      <rect x="296" y="98" width="28" height="6" rx="3" fill="#52525b" />
      <rect x="296" y="112" width="20" height="6" rx="3" fill="#52525b" />
      <rect x="296" y="126" width="26" height="6" rx="3" fill="#52525b" />
      <path d="M110 200 H370 L350 222 H130 Z" fill="#2c2c32" />
      <rect x="216" y="200" width="48" height="6" rx="3" fill="#18181b" />

      {/* access card */}
      <g className="fx-float-c">
        <g transform="translate(36 220) rotate(-10)">
          <rect width="112" height="70" rx="12" fill="url(#as-card)" />
          <rect x="14" y="16" width="24" height="18" rx="3" fill="rgba(255,255,255,0.75)" />
          <text x="62" y="30" fontSize="10" fontWeight="800" fill="#1c1002" letterSpacing="1">ACCESS</text>
          <rect x="14" y="46" width="60" height="5" rx="2.5" fill="rgba(20,10,0,0.55)" />
          <rect x="14" y="56" width="36" height="4" rx="2" fill="rgba(20,10,0,0.35)" />
        </g>
      </g>

      {/* phone */}
      <g className="fx-float-b">
        <g transform="translate(386 130) rotate(8)">
          <rect width="68" height="124" rx="13" fill="#121215" stroke="#45454d" strokeWidth="2" />
          <rect x="6" y="14" width="56" height="96" rx="8" fill="url(#as-phone)" opacity="0.9" />
          <rect x="25" y="5" width="18" height="4" rx="2" fill="#27272a" />
          <rect x="14" y="26" width="40" height="6" rx="3" fill="rgba(255,255,255,0.7)" />
          <rect x="14" y="40" width="28" height="5" rx="2.5" fill="rgba(255,255,255,0.5)" />
        </g>
      </g>

      {/* tags */}
      <g className="fx-float">
        <g transform="translate(168 18)">
          <rect width="144" height="28" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="16" cy="14" r="4" fill="#fbbf24" />
          <text x="28" y="18" fontSize="11" fill="#e4e4e7">LAP-1001 · Allocated</text>
        </g>
      </g>
      <g className="fx-float-b">
        <g transform="translate(30 112)">
          <rect width="104" height="28" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="16" cy="14" r="4" fill="#fbbf24" />
          <text x="28" y="18" fontSize="11" fill="#e4e4e7">CARD-2001</text>
        </g>
      </g>
      <g className="fx-float-c">
        <g transform="translate(360 82)">
          <rect width="96" height="28" rx="14" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="16" cy="14" r="4" fill="#34d399" />
          <text x="28" y="18" fontSize="11" fill="#e4e4e7">PHN-3001</text>
        </g>
      </g>
      <path d="M84 142 Q104 176 132 200" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="3 5" fill="none" />
      <path d="M408 110 Q380 150 350 196" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeDasharray="3 5" fill="none" />
      <Spark x={60} y={60} s={0.8} />
      <Spark x={444} y={290} s={0.8} c="#67e8f9" />
    </svg>
  );
}

/* ---------------- Team / org chart ---------------- */
function Avatar({ cx, cy, r, id }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 7} fill="none" stroke={`url(#${id})`} strokeWidth="2" strokeOpacity="0.6" />
      <circle cx={cx} cy={cy} r={r} fill="#101013" stroke={`url(#${id})`} strokeWidth="2.5" />
      <circle cx={cx} cy={cy - r * 0.05} r={r * 0.3} fill={`url(#${id})`} />
      <path
        d={`M${cx - r * 0.55} ${cy + r * 0.62} Q${cx} ${cy} ${cx + r * 0.55} ${cy + r * 0.62} Z`}
        fill={`url(#${id})`}
      />
    </g>
  );
}

function RolePill({ cx, cy, w = 92, label, color }) {
  return (
    <g>
      <rect x={cx - w / 2} y={cy} width={w} height="22" rx="11" fill="rgba(255,255,255,0.07)" stroke={color} strokeOpacity="0.6" />
      <text x={cx} y={cy + 15} textAnchor="middle" fontSize="11" fontWeight="700" fill={color}>{label}</text>
    </g>
  );
}

export function TeamScene({ className = "" }) {
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Team structure with manager, HR and IT">
      <defs>
        <radialGradient id="tm-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0" stopColor="#6366f1" stopOpacity="0.22" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tm-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a78bfa" /><stop offset="1" stopColor="#7c3aed" /></linearGradient>
        <linearGradient id="tm-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#22d3ee" /><stop offset="1" stopColor="#0891b2" /></linearGradient>
        <linearGradient id="tm-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fcd34d" /><stop offset="1" stopColor="#f59e0b" /></linearGradient>
        <linearGradient id="tm-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6ee7b7" /><stop offset="1" stopColor="#10b981" /></linearGradient>
      </defs>

      <ellipse cx="240" cy="180" rx="225" ry="165" fill="url(#tm-glow)" />

      <path d="M240 150 V176 M240 176 H84 V204 M240 176 V204 M240 176 H396 V204" stroke="rgba(255,255,255,0.22)" strokeWidth="2" fill="none" strokeLinejoin="round" />

      <Avatar cx={240} cy={86} r={30} id="tm-a" />
      <RolePill cx={240} cy={124} label="Manager" color="#a78bfa" />
      <Avatar cx={84} cy={236} r={26} id="tm-b" />
      <RolePill cx={84} cy={272} label="HR Admin" color="#22d3ee" />
      <Avatar cx={240} cy={236} r={26} id="tm-c" />
      <RolePill cx={240} cy={272} label="IT Admin" color="#fbbf24" />
      <Avatar cx={396} cy={236} r={26} id="tm-d" />
      <RolePill cx={396} cy={272} label="New hire" color="#34d399" />

      <g className="fx-float">
        <g transform="translate(24 28)">
          <rect width="124" height="30" rx="15" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="16" cy="15" r="4" fill="#34d399" />
          <text x="28" y="19" fontSize="11" fill="#e4e4e7">128 employees</text>
        </g>
      </g>
      <g className="fx-float-b">
        <g transform="translate(332 28)">
          <rect width="124" height="30" rx="15" fill={CARD_FILL} stroke={CARD_STROKE} />
          <circle cx="16" cy="15" r="4" fill="#a78bfa" />
          <text x="28" y="19" fontSize="11" fill="#e4e4e7">5 departments</text>
        </g>
      </g>
      <Spark x={440} y={150} s={0.8} c="#67e8f9" />
      <Spark x={36} y={150} s={0.7} />
    </svg>
  );
}

/* ---------------- Reports ---------------- */
export function ReportsScene({ className = "" }) {
  const heights = [50, 78, 58, 96, 70, 110, 84];
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Charts and a CSV export button">
      <defs>
        <radialGradient id="rp-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0" stopColor="#84cc16" stopOpacity="0.2" />
          <stop offset="1" stopColor="#84cc16" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rp-bar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#67e8f9" />
        </linearGradient>
        <linearGradient id="rp-btn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bef264" />
          <stop offset="1" stopColor="#84cc16" />
        </linearGradient>
      </defs>

      <ellipse cx="240" cy="180" rx="225" ry="165" fill="url(#rp-glow)" />
      <rect x="48" y="40" width="384" height="240" rx="18" fill="#0f0f12" stroke="#3f3f46" strokeWidth="2" />
      <circle cx="70" cy="60" r="4" fill="#fb7185" />
      <circle cx="84" cy="60" r="4" fill="#fbbf24" />
      <circle cx="98" cy="60" r="4" fill="#34d399" />
      <text x="118" y="64" fontSize="11" fill="#a1a1aa">Reports</text>
      <line x1="66" y1="250" x2="270" y2="250" stroke="rgba(255,255,255,0.12)" />
      {heights.map((h, i) => (
        <rect key={i} x={72 + i * 30} y={250 - h} width="20" height={h} rx="4" fill="url(#rp-bar)" />
      ))}

      <g transform="rotate(-90 362 130)">
        <circle cx="362" cy="130" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
        <circle cx="362" cy="130" r="40" fill="none" stroke="#34d399" strokeWidth="14" strokeDasharray="150.8 100.5" />
        <circle cx="362" cy="130" r="40" fill="none" stroke="#fbbf24" strokeWidth="14" strokeDasharray="62.8 188.5" strokeDashoffset="-150.8" />
        <circle cx="362" cy="130" r="40" fill="none" stroke="#f43f5e" strokeWidth="14" strokeDasharray="37.7 213.6" strokeDashoffset="-213.6" />
      </g>
      <text x="362" y="136" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fafafa">68%</text>
      <text x="362" y="150" textAnchor="middle" fontSize="9" fill="#a1a1aa">assets in use</text>

      <circle cx="318" cy="204" r="4" fill="#34d399" />
      <text x="328" y="208" fontSize="10" fill="#d4d4d8">Allocated</text>
      <circle cx="318" cy="222" r="4" fill="#fbbf24" />
      <text x="328" y="226" fontSize="10" fill="#d4d4d8">Available</text>
      <circle cx="318" cy="240" r="4" fill="#f43f5e" />
      <text x="328" y="244" fontSize="10" fill="#d4d4d8">Pending return</text>

      <g className="fx-float">
        <g transform="translate(296 292)">
          <rect width="136" height="36" rx="18" fill="url(#rp-btn)" />
          <path d="M20 12 V24 M14 19 L20 25 L26 19" stroke="#101a00" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="36" y="23" fontSize="12" fontWeight="800" fill="#101a00">Export CSV</text>
        </g>
      </g>
      <Spark x={40} y={320} s={0.8} c="#bef264" />
      <Spark x={452} y={34} s={0.7} c="#67e8f9" />
    </svg>
  );
}