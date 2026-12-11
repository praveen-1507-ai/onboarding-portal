import Link from "next/link";
import {
  Activity,
  ArrowUp,
  Briefcase,
  Check,
  ClipboardCheck,
  FileText,
  Laptop,
  Menu,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserMinus,
  Users,
} from "lucide-react";
import { auth } from "@/auth";
import FxButton from "@/components/premium/button";
import Magnetic from "@/components/premium/magnetic";
import Reveal from "@/components/premium/reveal";
import Tilt from "@/components/premium/tilt";
import HeroVisual from "@/components/premium/hero-visual";
import Contour from "@/components/premium/contour";
import Art from "@/components/premium/art";
import {
  DropdownButton,
  ExpandIconButton,
  FloatingActions,
  SlidingNav,
} from "@/components/premium/expandables";
import { Accordion, FeatureTabs, FlowToggle } from "@/components/premium/interactive";


export const metadata = {
  title: "Welcome",
  description:
    "Employee onboarding and offboarding management system for HR, IT and managers.",
  verification: {
    google: "uMH8DjBtTQlSQIzD4DWv6MtFYXQVr-IAb0BOyQDB4fs",
  },
};


const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#onboarding", label: "Onboarding" },
  { href: "#offboarding", label: "Offboarding" },
  { href: "#workflow", label: "Workflow" },
  { href: "#faq", label: "FAQ" },
];

const stats = [
  { value: "3", label: "User roles" },
  { value: "5", label: "Onboarding steps" },
  { value: "6", label: "Offboarding steps" },
  { value: "4", label: "Live charts" },
];

const gallery = [
  { art: "assets", title: "IT assets", text: "Allocate, track and verify every device.", color: "#fbbf24" },
  { art: "team", title: "People and departments", text: "Profiles, roles and reporting lines.", color: "#22d3ee" },
  { art: "reports", title: "Reports and exports", text: "Live charts and CSV downloads.", color: "#bef264" },
];

const flows = [
  {
    key: "onboarding",
    label: "Onboarding",
    tone: "emerald",
    steps: [
      { title: "Profile created", text: "HR registers the employee with department, designation and joining date." },
      { title: "Documents verified", text: "ID proof, offer letter and certificates are collected and checked." },
      { title: "IT setup", text: "Laptop, access card and accounts are allocated and recorded." },
      { title: "Manager checklist", text: "The manager completes the team induction tasks." },
      { title: "Go live", text: "HR completes onboarding and the employee becomes active." },
    ],
  },
  {
    key: "offboarding",
    label: "Offboarding",
    tone: "orange",
    steps: [
      { title: "Exit request", text: "HR or the manager raises the request with a last working day." },
      { title: "Manager approval", text: "The reporting manager approves or rejects with remarks." },
      { title: "Access removed", text: "IT disables email, VPN and system access from a checklist." },
      { title: "Assets returned", text: "Every laptop and card is verified back into inventory." },
      { title: "HR clearance", text: "Exit interview, dues and documents are closed out." },
      { title: "Exit completed", text: "The status updates to Exited and the record is archived." },
    ],
  },
];

const roleTabs = [
  {
    key: "hr",
    label: "HR Admin",
    tone: "cyan",
    tagline: "Owns the employee record",
    icon: <Users className="h-5 w-5" />,
    title: "From first day to last day",
    text: "HR keeps the full lifecycle in one place, with checklists that never get lost in email.",
    points: ["Add and edit employees", "Verify or reject documents", "Complete onboarding and grant exit clearance"],
    seed: 0,
    colors: ["#22d3ee", "#6366f1", "#d946ef"],
  },
  {
    key: "it",
    label: "IT Admin",
    tone: "amber",
    tagline: "Equipment and access",
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Every device accounted for",
    text: "IT allocates equipment on day one and gets it back, verified, on the last.",
    points: ["Allocate laptops, cards and phones", "Tick off access removal", "Verify asset returns"],
    seed: 1.4,
    colors: ["#fcd34d", "#f97316", "#f43f5e"],
  },
  {
    key: "manager",
    label: "Manager",
    tone: "violet",
    tagline: "Guides the team",
    icon: <Briefcase className="h-5 w-5" />,
    title: "Your team, always in sight",
    text: "Managers see only their own people and approve exits in a single click.",
    points: ["Complete team induction tasks", "Approve or reject exit requests", "Track team progress"],
    seed: 2.8,
    colors: ["#a78bfa", "#6366f1", "#f472b6"],
  },
];

const faqs = [
  { q: "Who can use the portal?", a: "HR admins, IT admins and managers. Each role signs in separately and only sees the screens and actions it needs." },
  { q: "How does onboarding get completed?", a: "All checklist tasks must be done, every document verified and at least one asset allocated. Then HR completes onboarding and the employee becomes active." },
  { q: "What happens during an exit?", a: "A request is raised, the manager approves it, IT removes access, assets are returned and verified, and HR grants clearance. The employee is then marked as exited." },
  { q: "Can I export data?", a: "Yes. The Reports page exports asset allocation, asset returns and offboarding status as CSV files." },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Onboarding Portal home">
      <span className="fx-icon-chip !h-10 !w-10 !rounded-xl" data-tone="light">
        <Briefcase className="h-5 w-5" />
      </span>
      <span className="fx-display text-sm font-bold uppercase leading-tight tracking-wide text-white">
        Onboarding
        <br />
        Portal
      </span>
    </Link>
  );
}

function BentoCard({ className = "", icon: Icon, tone = "blue", title, text, children }) {
  return (
    <div className={`fx-card fx-card-hover flex h-full flex-col p-6 sm:p-7 ${className}`}>
      <span className="fx-icon-chip" data-tone={tone}>
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="fx-t-h3 mt-5">{title}</h3>
      <p className="fx-t-small mt-2">{text}</p>
      <div className="mt-5 flex-1">{children}</div>
    </div>
  );
}

function Showcase({ id, reverse, kicker, color, title, text, points, art, actions }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-28 px-6 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal className={reverse ? "lg:order-2" : ""}>
          <div>
            <p className="fx-t-caption" style={{ color }}>
              {kicker}
            </p>
            <h2 className="fx-t-h2 mt-3">{title}</h2>
            <p className="fx-t-body mt-4 max-w-xl">{text}</p>
            <ul className="mt-6 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-slate-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10" style={{ color }}>
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">{actions}</div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="fx-card p-4 sm:p-6">
            <Art name={art} className="h-auto w-full" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default async function LandingPage() {
  const session = await auth();
  const signedIn = Boolean(session?.user);
  const entryHref = signedIn ? "/dashboard" : "/login";
  const entryLabel = signedIn ? "Dashboard" : "Sign in";

  const mobileItems = [
    ...navLinks,
    { href: "#roles", label: "Roles" },
    { href: entryHref, label: entryLabel, native: true },
  ];

  return (
    <div className="min-h-screen overflow-x-clip text-white">
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Navigation */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 pt-4">
          <div className="pointer-events-auto flex h-16 items-center justify-between gap-4 rounded-full border border-white/10 bg-[#0a0a0c]/80 px-4 backdrop-blur-xl sm:px-6">
            <Logo />

            <div className="hidden lg:block">
              <SlidingNav links={navLinks} />
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden md:block">
                <DropdownButton
                  label="Product"
                  size="sm"
                  tone="violet"
                  align="right"
                  items={[
                    { label: "Employee management", href: "#features", description: "Profiles, departments, status", icon: <Users className="h-4 w-4" /> },
                    { label: "Onboarding", href: "#onboarding", description: "Checklists and documents", icon: <ClipboardCheck className="h-4 w-4" /> },
                    { label: "IT assets", href: "#features", description: "Allocate and verify returns", icon: <Laptop className="h-4 w-4" /> },
                    { label: "Offboarding", href: "#offboarding", description: "Approvals and clearance", icon: <UserMinus className="h-4 w-4" /> },
                  ]}
                />
              </div>

              <FxButton
                href={entryHref}
                native
                size="sm"
                tone={signedIn ? "emerald" : "blue"}
                arrow
              >
                {entryLabel}
              </FxButton>

              <div className="lg:hidden">
                <DropdownButton
                  icon={<Menu className="h-5 w-5" />}
                  tone="slate"
                  align="right"
                  items={mobileItems}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-36 lg:grid-cols-[1.05fr_0.95fr] lg:pt-44">
          <div>
            <p className="fx-eyebrow fx-fade-up">
              <span className="fx-dot" />
              Employee lifecycle platform
            </p>

            <h1 className="fx-t-display fx-fade-up fx-d1 mt-6">
              Onboard <span className="fx-text-gradient">smarter.</span>
              <br />
              Offboard <span className="fx-mark">smoothly.</span>
            </h1>

            <p className="fx-t-lead fx-fade-up fx-d2 mt-6 max-w-xl">
              One workspace for HR, IT and managers to welcome new joiners, track
              documents and equipment, and close every exit with clear approvals.
            </p>

            <div className="fx-fade-up fx-d3 mt-9 flex flex-wrap items-center gap-4">
              <Magnetic>
                <FxButton
                  href={entryHref}
                  native
                  tone="emerald"
                  size="lg"
                  arrow
                  icon={<Rocket className="h-5 w-5" />}
                >
                  Get started
                </FxButton>
              </Magnetic>
              <FxButton
                href="#workflow"
                variant="outline"
                tone="amber"
                size="lg"
                icon={<Play className="h-4 w-4" />}
              >
                See how it works
              </FxButton>
            </div>

            <ul className="fx-fade-up fx-d4 mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-300">
              {["Role-based access", "Live analytics", "CSV exports"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                    <Check className="h-3 w-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-12 hidden lg:block">
              <div className="fx-mouse" aria-hidden="true" />
            </div>
          </div>

          <Tilt className="relative z-10">
            <HeroVisual />
          </Tilt>
        </section>

        {/* Stats */}
        <section className="mx-auto max-w-7xl px-6">
          <Reveal>
            <div className="fx-card grid grid-cols-2 gap-6 p-8 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="fx-t-num fx-text-gradient text-5xl">{s.value}</p>
                  <p className="fx-t-small mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-28 px-6 py-28">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="fx-eyebrow">Features</p>
              <h2 className="fx-t-h2 mt-5">Everything from the first day to the last</h2>
              <p className="fx-t-body mt-4">
                Six connected modules replace scattered spreadsheets and email chains.
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            <Reveal className="sm:col-span-2 lg:col-span-3 lg:row-span-2">
              <BentoCard
                icon={ClipboardCheck}
                tone="emerald"
                title="Guided onboarding"
                text="Role-based checklists keep HR, IT and managers in sync."
              >
                <ul className="space-y-2.5">
                  {[
                    ["Collect joining documents", true],
                    ["Create email and system access", true],
                    ["Allocate laptop and access card", true],
                    ["Introduce employee to the team", false],
                    ["Set 30-day goals", false],
                  ].map(([t, done]) => (
                    <li key={t} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-md ${done ? "bg-emerald-500/25 text-emerald-300" : "border border-white/20"}`}>
                        {done ? <Check className="h-3 w-3" /> : null}
                      </span>
                      <span className={done ? "text-slate-400 line-through" : "text-slate-200"}>{t}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[60%] rounded-full" style={{ background: "linear-gradient(90deg,#34d399,#22d3ee)" }} />
                </div>
              </BentoCard>
            </Reveal>

            <Reveal delay={80} className="lg:col-span-3">
              <BentoCard icon={Laptop} tone="amber" title="IT asset management" text="Allocate on day one, verify the return on the last.">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["Laptop · LAP-1001", "bg-amber-400"],
                    ["Card · CARD-2001", "bg-amber-400"],
                    ["Phone · PHN-3001", "bg-emerald-400"],
                    ["Laptop · LAP-1002", "bg-emerald-400"],
                  ].map(([t, dot]) => (
                    <span key={t} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200">
                      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                      {t}
                    </span>
                  ))}
                </div>
              </BentoCard>
            </Reveal>

            <Reveal delay={140} className="lg:col-span-3">
              <BentoCard icon={UserMinus} tone="orange" title="Offboarding workflow" text="Approvals, access removal and clearance in one flow.">
                <div className="flex items-center">
                  {["Request", "Approval", "IT", "Assets", "HR", "Done"].map((s, i, arr) => (
                    <div key={s} className="flex flex-1 items-center">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${i < 3 ? "bg-emerald-500 text-white" : i === 3 ? "bg-white text-slate-900" : "bg-white/10 text-slate-400"}`}>
                        {i < 3 ? <Check className="h-3 w-3" /> : i + 1}
                      </span>
                      {i < arr.length - 1 ? <span className={`h-0.5 flex-1 ${i < 3 ? "bg-emerald-500" : "bg-white/10"}`} /> : null}
                    </div>
                  ))}
                </div>
              </BentoCard>
            </Reveal>

            <Reveal delay={60} className="lg:col-span-2">
              <BentoCard icon={FileText} tone="pink" title="Document verification" text="Verify or reject with remarks.">
                <ul className="space-y-2 text-xs">
                  {[
                    ["ID proof", "Verified", "text-emerald-300 bg-emerald-500/15"],
                    ["Offer letter", "Verified", "text-emerald-300 bg-emerald-500/15"],
                    ["Address proof", "Pending", "text-amber-300 bg-amber-500/15"],
                  ].map(([n, s, tone]) => (
                    <li key={n} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                      <span className="text-slate-200">{n}</span>
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${tone}`}>{s}</span>
                    </li>
                  ))}
                </ul>
              </BentoCard>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-2">
              <BentoCard icon={Activity} tone="lime" title="Live analytics" text="Charts update as work gets done.">
                <div className="flex h-20 items-end gap-2">
                  {[40, 62, 48, 80, 58, 92, 70].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t-md" style={{ height: `${h}%`, background: "linear-gradient(180deg,#bef264,#22d3ee)" }} />
                  ))}
                </div>
              </BentoCard>
            </Reveal>

            <Reveal delay={180} className="lg:col-span-2">
              <BentoCard icon={ShieldCheck} tone="violet" title="Role-based access" text="Everyone sees only what they need.">
                <div className="flex flex-wrap gap-2">
                  {["HR Admin", "IT Admin", "Manager"].map((r) => (
                    <span key={r} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200">
                      {r}
                    </span>
                  ))}
                </div>
              </BentoCard>
            </Reveal>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {gallery.map((g, i) => (
              <Reveal key={g.title} delay={i * 90}>
                <div className="fx-card fx-card-hover h-full p-5">
                  <Art name={g.art} className="h-auto w-full" />
                  <p className="fx-t-h3 mt-4" style={{ color: g.color }}>{g.title}</p>
                  <p className="fx-t-small mt-1">{g.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Onboarding showcase */}
        <Showcase
          id="onboarding"
          kicker="Onboarding"
          color="#34d399"
          art="onboarding"
          title={
            <>
              Welcome new joiners, <span className="text-emerald-300">the right way</span>
            </>
          }
          text="From the first document to the first laptop, every step is a checklist with an owner. HR, IT and managers each tick off their part, and progress is visible to everyone."
          points={[
            "Role-based checklists for HR, IT and managers",
            "Document upload, verify or reject with remarks",
            "Laptop and access card allocation",
            "Complete onboarding only when everything is done",
          ]}
          actions={
            <>
              <FxButton href={entryHref} native tone="emerald" arrow>
                Start onboarding
              </FxButton>
              <FxButton href="#workflow" variant="ghost" tone="cyan">
                See the steps
              </FxButton>
            </>
          }
        />

        {/* Offboarding showcase */}
        <Showcase
          id="offboarding"
          reverse
          kicker="Offboarding"
          color="#fb923c"
          art="offboarding"
          title={
            <>
              Say goodbye <span className="text-orange-300">smoothly</span>
            </>
          }
          text="Every exit follows the same clear path: approval, access removal, asset return and HR clearance. Nothing is forgotten, and the status is always visible."
          points={[
            "Exit request with manager approval",
            "IT access removal checklist",
            "Asset return verification",
            "HR clearance and final exit status",
          ]}
          actions={
            <>
              <FxButton href={entryHref} native tone="orange" arrow>
                Start an exit
              </FxButton>
              <FxButton href="#roles" variant="outline" tone="rose">
                Who does what
              </FxButton>
            </>
          }
        />

        {/* Workflow */}
        <section id="workflow" className="relative scroll-mt-28 overflow-hidden py-24">
          <Contour
            id="wf"
            rings={13}
            size={640}
            seed={2}
            className="pointer-events-none absolute -left-52 top-10 w-[560px] max-w-none opacity-25"
          />
          <div className="relative mx-auto max-w-7xl px-6">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <p className="fx-eyebrow">Workflow</p>
                <h2 className="fx-t-h2 mt-5">Two clear journeys, fully tracked</h2>
                <p className="fx-t-body mt-4">Switch between the two flows to see every step.</p>
              </div>
            </Reveal>
            <div className="mt-12">
              <FlowToggle flows={flows} />
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="mx-auto max-w-7xl scroll-mt-28 px-6 py-24">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="fx-eyebrow">Roles</p>
              <h2 className="fx-t-h2 mt-5">The right access for the right person</h2>
            </div>
          </Reveal>
          <Reveal className="mt-14">
            <FeatureTabs tabs={roleTabs} />
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-28 px-6 pb-24">
          <Reveal>
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="fx-eyebrow">FAQ</p>
              <h2 className="fx-t-h2 mt-5">Questions, answered</h2>
            </div>
          </Reveal>
          <Reveal>
            <Accordion items={faqs} />
          </Reveal>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-7xl px-6 pb-24">
          <Reveal>
            <div className="fx-card relative overflow-hidden px-8 py-16 text-center">
              <Contour
                id="cta"
                rings={12}
                size={520}
                seed={4}
                className="pointer-events-none absolute -right-24 -top-32 w-[420px] max-w-none opacity-40"
              />
              <div className="relative">
                <h2 className="fx-t-h1">
                  Ready to <span className="fx-text-gradient">simplify</span> onboarding?
                </h2>
                <p className="fx-t-lead mx-auto mt-4 max-w-xl">
                  Sign in with your HR, IT or manager account and see every
                  employee, task and asset in one place.
                </p>

                <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
                  <FxButton href={entryHref} native variant="glow" tone="cyan" size="lg" arrow>
                    {signedIn ? "Open dashboard" : "Start now"}
                  </FxButton>
                  <FxButton href="/login" native variant="elevated" tone="amber" size="lg">
                    Sign in
                  </FxButton>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <ExpandIconButton href="#features" tone="cyan" label="Features" icon={<Sparkles className="h-5 w-5" />} />
                  <ExpandIconButton href="#onboarding" tone="emerald" label="Onboarding" icon={<ClipboardCheck className="h-5 w-5" />} />
                  <ExpandIconButton href="#offboarding" tone="orange" label="Offboarding" icon={<UserMinus className="h-5 w-5" />} />
                  <ExpandIconButton href="#roles" tone="violet" label="Roles" icon={<Users className="h-5 w-5" />} />
                  <ExpandIconButton href="#faq" tone="pink" label="FAQ" icon={<FileText className="h-5 w-5" />} />
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
          <Logo />
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-2">
            <FxButton href="#features" variant="ghost" tone="cyan" size="sm">Features</FxButton>
            <FxButton href="#onboarding" variant="ghost" tone="emerald" size="sm">Onboarding</FxButton>
            <FxButton href="#offboarding" variant="ghost" tone="orange" size="sm">Offboarding</FxButton>
            <FxButton href="#faq" variant="ghost" tone="violet" size="sm">FAQ</FxButton>
            <FxButton href={entryHref} native variant="outline" tone="blue" size="sm">
              {entryLabel}
            </FxButton>
          </nav>
          <p className="fx-t-small text-xs">
            © {new Date().getFullYear()} Employee Onboarding &amp; Offboarding Management System
          </p>
        </div>
      </footer>

      <FloatingActions
        items={[
          { label: "Features", href: "#features", tone: "cyan", icon: <Sparkles className="h-4 w-4" /> },
          { label: "Workflow", href: "#workflow", tone: "amber", icon: <Activity className="h-4 w-4" /> },
          { label: entryLabel, href: entryHref, native: true, tone: "emerald", icon: <Rocket className="h-4 w-4" /> },
          { label: "Back to top", action: "top", tone: "slate", icon: <ArrowUp className="h-4 w-4" /> },
        ]}
      />
    </div>
  );
}