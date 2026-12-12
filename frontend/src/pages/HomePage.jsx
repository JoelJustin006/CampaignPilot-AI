import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  FileText,
  FlaskConical,
  Layers,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FloatingOrbCanvas } from '../components/landing/FloatingOrbCanvas';
import { useAuth } from '../context/AuthContext';

const PREVIEW_SERIES = [
  { day: 'Day 01', allocated: 42, outcomes: 31 },
  { day: 'Day 05', allocated: 58, outcomes: 46 },
  { day: 'Day 10', allocated: 64, outcomes: 52 },
  { day: 'Day 15', allocated: 79, outcomes: 68 },
  { day: 'Day 20', allocated: 84, outcomes: 76 },
  { day: 'Day 25', allocated: 91, outcomes: 88 },
  { day: 'Day 30', allocated: 96, outcomes: 94 },
];

const PLATFORM_HIGHLIGHTS = [
  {
    code: '01 / ORCHESTRATION',
    title: 'Campaign Orchestration',
    icon: Layers,
    bullets: [
      'Organize campaign workflows.',
      'Manage campaign execution.',
      'Coordinate campaign operations.',
    ],
  },
  {
    code: '02 / EVALUATION',
    title: 'AI-Powered Evaluation',
    icon: ShieldCheck,
    bullets: [
      'Evaluate campaign performance.',
      'Generate structured insights.',
      'Identify improvement opportunities.',
    ],
  },
  {
    code: '03 / ANALYTICS',
    title: 'Intelligent Analytics',
    icon: BarChart3,
    bullets: [
      'Understand campaign metrics.',
      'Explore performance patterns.',
      'Track important outcomes.',
    ],
  },
  {
    code: '04 / PROVENANCE',
    title: 'Evidence-Based Insights',
    icon: Sparkles,
    bullets: [
      'Connect findings with supporting evidence.',
      'Maintain traceability.',
      'Improve decision confidence.',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01 — Plan',
    label: 'STAGE_01',
    description: 'Organize campaign objectives, requirements and execution workflows.',
  },
  {
    step: '02 — Execute',
    label: 'STAGE_02',
    description: 'Coordinate campaign operations through an intelligent platform.',
  },
  {
    step: '03 — Evaluate',
    label: 'STAGE_03',
    description: 'Analyze results, identify insights and make better-informed decisions.',
  },
];

const CAPABILITY_CARDS = [
  {
    title: 'Campaign Management',
    icon: Target,
    offset: 'lg:translate-y-0',
    description:
      'Unify campaign briefs, placement constraints, creative inventories, and case-level execution states in one structured workspace.',
    items: ['Brief-to-campaign mapping', 'Placement & budget guardrails', 'Multi-dataset switching'],
  },
  {
    title: 'AI Evaluation',
    icon: Cpu,
    offset: 'lg:translate-y-6',
    description:
      'Run deterministic verification alongside structured agent reasoning to validate allocations, secondary metrics, and evidence provenance.',
    items: ['Schema & constraint checks', 'Case-level pass/fail audits', 'Unallocated spend protection'],
  },
  {
    title: 'Performance Analytics',
    icon: Activity,
    offset: 'lg:translate-y-2',
    description:
      'Inspect spend distribution, outcome efficiency, A/B experiment comparisons, and channel allocation shifts across active runs.',
    items: ['Budget & outcome tracking', 'Experiment variant comparisons', 'Dataset-aware filtering'],
  },
  {
    title: 'Evidence & Reporting',
    icon: FileText,
    offset: 'lg:translate-y-8',
    description:
      'Trace every decision back to SQLite records, historical deliveries, and creative assets with export-ready CSV reporting.',
    items: ['Verifiable source references', 'Creative asset inspection', 'One-click CSV export'],
  },
];

const SIDEBAR_PREVIEW_ITEMS = [
  { label: 'Overview', icon: Layers, active: true },
  { label: 'Campaigns', icon: Target, active: false },
  { label: 'Analytics', icon: BarChart3, active: false },
  { label: 'Creative Intelligence', icon: Sparkles, active: false },
  { label: 'A/B Experiments', icon: FlaskConical, active: false },
  { label: 'Budget Optimizer', icon: Wallet, active: false },
  { label: 'AI Recommendations', icon: Cpu, active: false },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden text-[#f4f2ff] selection:bg-[#6f78ff]/40 selection:text-white"
      style={{
        backgroundColor: '#0d0830',
        fontFamily: "'Inter Tight', 'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Atmospheric fixed layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(68% 54% at 72% 16%, rgba(111, 120, 255, 0.22) 0%, rgba(13, 8, 48, 0) 70%), radial-gradient(52% 46% at 18% 72%, rgba(141, 148, 255, 0.14) 0%, rgba(13, 8, 48, 0) 68%), linear-gradient(180deg, #0d0830 0%, #090523 55%, #07041b 100%)',
        }}
      />
      <FloatingOrbCanvas />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[rgba(196,178,255,0.12)] bg-[#0d0830]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(196,178,255,0.28)] bg-gradient-to-br from-[#6f78ff] to-[#4f46e5] shadow-[0_0_24px_rgba(111,120,255,0.45)]">
              <Sparkles className="h-4 w-4 text-white" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#f4f2ff]">
              CampaignPilot <span className="text-[#8d94ff]">AI</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="text-[13.5px] font-medium text-[rgba(236,232,255,0.78)] transition-colors hover:text-[#f4f2ff]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('platform')}
              className="text-[13.5px] font-medium text-[rgba(236,232,255,0.78)] transition-colors hover:text-[#f4f2ff]"
            >
              Platform
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="text-[13.5px] font-medium text-[rgba(236,232,255,0.78)] transition-colors hover:text-[#f4f2ff]"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-[13.5px] font-medium text-[rgba(236,232,255,0.78)] transition-colors hover:text-[#f4f2ff]"
            >
              How It Works
            </button>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link
                to="/overview"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6f78ff] px-4 py-2 text-[13px] font-medium text-white shadow-[0_0_24px_rgba(111,120,255,0.38)] transition-all hover:bg-[#8d94ff]"
              >
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2 text-[13.5px] font-medium text-[rgba(236,232,255,0.84)] transition-colors hover:bg-[rgba(196,178,255,0.08)] hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(196,178,255,0.28)] bg-[#6f78ff] px-4 py-2 text-[13.5px] font-medium text-white shadow-[0_0_24px_rgba(111,120,255,0.38)] transition-all hover:bg-[#8d94ff]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(196,178,255,0.2)] bg-[rgba(255,255,255,0.04)] text-[#f4f2ff] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[rgba(196,178,255,0.12)] bg-[#0d0830]/95 px-4 py-4 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => scrollToSection('home')}
                className="rounded-lg px-3 py-2 text-left text-[14px] text-[rgba(236,232,255,0.84)] hover:bg-[rgba(196,178,255,0.08)]"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('platform')}
                className="rounded-lg px-3 py-2 text-left text-[14px] text-[rgba(236,232,255,0.84)] hover:bg-[rgba(196,178,255,0.08)]"
              >
                Platform
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="rounded-lg px-3 py-2 text-left text-[14px] text-[rgba(236,232,255,0.84)] hover:bg-[rgba(196,178,255,0.08)]"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="rounded-lg px-3 py-2 text-left text-[14px] text-[rgba(236,232,255,0.84)] hover:bg-[rgba(196,178,255,0.08)]"
              >
                How It Works
              </button>
              <div className="mt-2 flex items-center gap-2 border-t border-[rgba(196,178,255,0.12)] pt-3">
                {isAuthenticated ? (
                  <Link
                    to="/overview"
                    className="flex-1 rounded-full bg-[#6f78ff] px-4 py-2.5 text-center text-[13.5px] font-medium text-white"
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="flex-1 rounded-full border border-[rgba(196,178,255,0.22)] px-4 py-2 text-center text-[13.5px] font-medium text-[#f4f2ff]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1 rounded-full bg-[#6f78ff] px-4 py-2 text-center text-[13.5px] font-medium text-white"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section
          id="home"
          className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-between px-4 pb-12 pt-16 sm:px-6 lg:px-8 lg:pt-24"
        >
          <div className="max-w-3xl">
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[rgba(196,178,255,0.22)] bg-[rgba(111,120,255,0.12)] px-3.5 py-1.5 text-[11.5px] tracking-[0.08em] text-[#c4b2ff]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#8d94ff] shadow-[0_0_8px_#8d94ff]" />
              CAMPAIGNPILOT AI // OPERATIONS STUDIO
            </div>

            <h1 className="text-[clamp(2.75rem,6vw,5.25rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-[#f4f2ff]">
              Your Campaigns.
              <br />
              Your{' '}
              <span
                className="font-normal italic text-[#b9beff]"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '1.08em' }}
              >
                Intelligence.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-[16px] leading-[1.65] text-[rgba(236,232,255,0.72)] sm:text-[18px]">
              An intelligent campaign operations platform that brings campaign orchestration,
              evaluation, analytics and AI-powered decision-making into one workspace.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollToSection('platform')}
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(196,178,255,0.24)] bg-[rgba(255,255,255,0.06)] px-6 py-3 text-[14px] font-medium text-[#f4f2ff] backdrop-blur-md transition-all hover:border-[rgba(196,178,255,0.45)] hover:bg-[rgba(196,178,255,0.12)]"
              >
                Explore Platform
              </button>
              <Link
                to={isAuthenticated ? '/overview' : '/register'}
                className="inline-flex items-center gap-2 rounded-full bg-[#6f78ff] px-6 py-3 text-[14px] font-medium text-white shadow-[0_0_32px_rgba(111,120,255,0.45)] transition-all hover:bg-[#8d94ff]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Scroll-down interaction card */}
          <div className="mt-14 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <button
              type="button"
              onClick={() => scrollToSection('platform')}
              className="group flex items-center gap-3.5 rounded-2xl border border-[rgba(196,178,255,0.18)] bg-gradient-to-br from-[rgba(111,120,255,0.14)] to-[rgba(255,255,255,0.03)] px-4 py-3 text-left backdrop-blur-md transition-all hover:border-[rgba(196,178,255,0.36)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(196,178,255,0.2)] bg-[rgba(13,8,48,0.6)] text-[#8d94ff] transition-transform group-hover:translate-y-0.5">
                <ArrowDown className="h-4 w-4" />
              </span>
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.12em] text-[#8d94ff]"
                  style={{ fontFamily: "'Fira Code', monospace" }}
                >
                  SCROLL TO EXPLORE
                </div>
                <div className="text-[13px] text-[rgba(236,232,255,0.82)]">
                  Platform architecture &amp; live workspace preview
                </div>
              </div>
            </button>

            <div
              className="flex items-center gap-6 text-[12px] text-[rgba(236,232,255,0.58)]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              <span>01 / ORCHESTRATE</span>
              <span>02 / EVALUATE</span>
              <span>03 / DECIDE</span>
            </div>
          </div>
        </section>

        {/* Platform Overview Section */}
        <section id="platform" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div
              className="text-[11.5px] uppercase tracking-[0.14em] text-[#8d94ff]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              PLATFORM OVERVIEW
            </div>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#f4f2ff]">
              One platform. Complete{' '}
              <span
                className="font-normal italic text-[#b9beff]"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                campaign intelligence.
              </span>
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[rgba(236,232,255,0.72)]">
              Move from campaign planning to execution and evaluation with an intelligent workflow
              built for modern campaign operations.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group relative rounded-2xl border border-[rgba(196,178,255,0.16)] bg-gradient-to-b from-[rgba(111,120,255,0.11)] via-[rgba(27,19,74,0.55)] to-[rgba(13,8,48,0.7)] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(196,178,255,0.38)] hover:shadow-[0_18px_40px_rgba(8,5,32,0.65)]"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[11px] tracking-[0.08em] text-[#8d94ff]"
                      style={{ fontFamily: "'Fira Code', monospace" }}
                    >
                      {item.code}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(196,178,255,0.2)] bg-[rgba(111,120,255,0.16)] text-[#c4b2ff]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#f4f2ff]">
                    {item.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-[13.5px] text-[rgba(236,232,255,0.74)]">
                    {item.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8d94ff]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dashboard Preview Section */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[rgba(196,178,255,0.18)] bg-gradient-to-b from-[rgba(26,18,72,0.8)] to-[rgba(11,7,40,0.9)] p-4 shadow-[0_32px_90px_rgba(4,2,18,0.75)] backdrop-blur-2xl sm:p-6">
            {/* Preview Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(196,178,255,0.14)] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[rgba(196,178,255,0.3)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[rgba(196,178,255,0.22)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[rgba(196,178,255,0.16)]" />
                </div>
                <span
                  className="text-[11.5px] text-[rgba(236,232,255,0.68)]"
                  style={{ fontFamily: "'Fira Code', monospace" }}
                >
                  workspace://campaignpilot-ai/overview
                </span>
              </div>
              <span
                className="rounded-full border border-[rgba(196,178,255,0.22)] bg-[rgba(111,120,255,0.16)] px-3 py-1 text-[11px] text-[#c4b2ff]"
                style={{ fontFamily: "'Fira Code', monospace" }}
              >
                Illustrative Workspace Preview
              </span>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[230px_1fr]">
              {/* Preview Sidebar */}
              <aside className="rounded-2xl border border-[rgba(196,178,255,0.12)] bg-[rgba(13,8,48,0.65)] p-3.5">
                <div
                  className="px-2.5 pb-2 text-[10px] uppercase tracking-[0.12em] text-[rgba(236,232,255,0.48)]"
                  style={{ fontFamily: "'Fira Code', monospace" }}
                >
                  MARKETING &amp; OPTIMIZE
                </div>
                <div className="space-y-1">
                  {SIDEBAR_PREVIEW_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] ${
                          item.active
                            ? 'border border-[rgba(196,178,255,0.25)] bg-[rgba(111,120,255,0.2)] font-medium text-[#f4f2ff]'
                            : 'text-[rgba(236,232,255,0.64)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-[#8d94ff]" />
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </aside>

              {/* Preview Main Surface */}
              <div className="space-y-4">
                {/* KPI Strip */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: 'ACTIVE CAMPAIGNS', value: '30', note: 'Brief-linked inventory' },
                    { label: 'BUDGET ALLOCATION', value: '94.2%', note: 'Constraint-verified' },
                    { label: 'EVALUATION STATUS', value: 'PASS', note: 'Schema & provenance' },
                    { label: 'CASE TRACEABILITY', value: '100%', note: 'Evidence-referenced' },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-xl border border-[rgba(196,178,255,0.14)] bg-[rgba(19,13,62,0.72)] p-4"
                    >
                      <div
                        className="text-[10.5px] uppercase tracking-[0.1em] text-[rgba(236,232,255,0.58)]"
                        style={{ fontFamily: "'Fira Code', monospace" }}
                      >
                        {kpi.label}
                      </div>
                      <div
                        className="mt-2 text-[22px] font-semibold text-[#f4f2ff] tabular-nums"
                        style={{ fontFamily: "'Fira Code', monospace" }}
                      >
                        {kpi.value}
                      </div>
                      <div className="mt-1 text-[11.5px] text-[#8d94ff]">{kpi.note}</div>
                    </div>
                  ))}
                </div>

                {/* Chart + Activity */}
                <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
                  <div className="rounded-xl border border-[rgba(196,178,255,0.14)] bg-[rgba(19,13,62,0.72)] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <div className="text-[14px] font-medium text-[#f4f2ff]">
                          Allocation &amp; Outcome Index
                        </div>
                        <div className="text-[11.5px] text-[rgba(236,232,255,0.62)]">
                          Illustrative trajectory across evaluation checkpoints
                        </div>
                      </div>
                      <span
                        className="text-[11px] text-[#8d94ff]"
                        style={{ fontFamily: "'Fira Code', monospace" }}
                      >
                        RECHARTS_LIVE_UI
                      </span>
                    </div>
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={PREVIEW_SERIES}>
                          <defs>
                            <linearGradient id="cpVioletFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6f78ff" stopOpacity={0.45} />
                              <stop offset="95%" stopColor="#6f78ff" stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="cpLavenderFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#c4b2ff" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#c4b2ff" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="rgba(196,178,255,0.1)" strokeDasharray="3 3" />
                          <XAxis
                            dataKey="day"
                            stroke="rgba(236,232,255,0.45)"
                            tick={{ fontSize: 11 }}
                          />
                          <YAxis stroke="rgba(236,232,255,0.45)" tick={{ fontSize: 11 }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#130d3e',
                              borderColor: 'rgba(196,178,255,0.25)',
                              borderRadius: '10px',
                              color: '#f4f2ff',
                              fontSize: '12px',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="allocated"
                            stroke="#8d94ff"
                            strokeWidth={2}
                            fill="url(#cpVioletFill)"
                          />
                          <Area
                            type="monotone"
                            dataKey="outcomes"
                            stroke="#c4b2ff"
                            strokeWidth={2}
                            fill="url(#cpLavenderFill)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[rgba(196,178,255,0.14)] bg-[rgba(19,13,62,0.72)] p-4">
                    <div className="text-[14px] font-medium text-[#f4f2ff]">Recent Activity</div>
                    <div className="mt-3 space-y-3">
                      {[
                        {
                          title: 'Brief constraints verified',
                          meta: 'Budget caps & secondary metrics',
                          status: 'Verified',
                        },
                        {
                          title: 'Creative assets indexed',
                          meta: 'Images, MP4 video & copy metadata',
                          status: 'Ready',
                        },
                        {
                          title: 'Evaluation run completed',
                          meta: 'Independent schema & provenance audit',
                          status: 'Passed',
                        },
                      ].map((row) => (
                        <div
                          key={row.title}
                          className="flex items-start justify-between gap-2 rounded-lg border border-[rgba(196,178,255,0.1)] bg-[rgba(13,8,48,0.55)] p-3"
                        >
                          <div>
                            <div className="text-[12.5px] font-medium text-[#f4f2ff]">{row.title}</div>
                            <div className="mt-0.5 text-[11.5px] text-[rgba(236,232,255,0.6)]">
                              {row.meta}
                            </div>
                          </div>
                          <span
                            className="shrink-0 rounded-full border border-[rgba(141,148,255,0.3)] bg-[rgba(111,120,255,0.15)] px-2 py-0.5 text-[10.5px] text-[#c4b2ff]"
                            style={{ fontFamily: "'Fira Code', monospace" }}
                          >
                            {row.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div
              className="text-[11.5px] uppercase tracking-[0.14em] text-[#8d94ff]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              WORKFLOW ARCHITECTURE
            </div>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#f4f2ff]">
              Three steps from brief to{' '}
              <span
                className="font-normal italic text-[#b9beff]"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                verified decision.
              </span>
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[rgba(196,178,255,0.16)] bg-gradient-to-br from-[rgba(111,120,255,0.12)] to-[rgba(13,8,48,0.72)] p-7 backdrop-blur-xl transition-all hover:border-[rgba(196,178,255,0.35)]"
              >
                <div
                  className="text-[11px] tracking-[0.12em] text-[#8d94ff]"
                  style={{ fontFamily: "'Fira Code', monospace" }}
                >
                  {item.label}
                </div>
                <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.025em] text-[#f4f2ff]">
                  {item.step}
                </h3>
                <p className="mt-3 text-[14.5px] leading-[1.65] text-[rgba(236,232,255,0.72)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Use Cases and Capabilities Section */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div
              className="text-[11.5px] uppercase tracking-[0.14em] text-[#8d94ff]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              USE CASES &amp; CAPABILITIES
            </div>
            <h2 className="mt-3 text-[clamp(2rem,4vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#f4f2ff]">
              Built for disciplined{' '}
              <span
                className="font-normal italic text-[#b9beff]"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                campaign operations.
              </span>
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:pb-10">
            {CAPABILITY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className={`rounded-2xl border border-[rgba(196,178,255,0.16)] bg-gradient-to-b from-[rgba(111,120,255,0.12)] via-[rgba(20,14,62,0.68)] to-[rgba(13,8,48,0.85)] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-[rgba(196,178,255,0.4)] ${card.offset}`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(196,178,255,0.22)] bg-[rgba(111,120,255,0.15)] text-[#c4b2ff]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.02em] text-[#f4f2ff]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[rgba(236,232,255,0.72)]">
                    {card.description}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[rgba(196,178,255,0.12)] pt-4 text-[12.5px] text-[rgba(236,232,255,0.82)]">
                    {card.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#8d94ff]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[rgba(196,178,255,0.22)] bg-gradient-to-br from-[rgba(111,120,255,0.2)] via-[rgba(26,18,74,0.82)] to-[rgba(13,8,48,0.92)] px-6 py-16 text-center backdrop-blur-2xl sm:px-12">
            <h2 className="text-[clamp(2.1rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#f4f2ff]">
              Make Every Campaign{' '}
              <span
                className="font-normal italic text-[#b9beff]"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                Smarter.
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.65] text-[rgba(236,232,255,0.74)]">
              Bring campaign intelligence, execution and evaluation together with CampaignPilot AI.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to={isAuthenticated ? '/overview' : '/register'}
                className="inline-flex items-center gap-2 rounded-full bg-[#6f78ff] px-6 py-3 text-[14px] font-medium text-white shadow-[0_0_32px_rgba(111,120,255,0.45)] transition-all hover:bg-[#8d94ff]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('platform')}
                className="inline-flex items-center gap-2 rounded-full border border-[rgba(196,178,255,0.25)] bg-[rgba(255,255,255,0.06)] px-6 py-3 text-[14px] font-medium text-[#f4f2ff] transition-all hover:border-[rgba(196,178,255,0.45)] hover:bg-[rgba(196,178,255,0.12)]"
              >
                Explore Platform
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[rgba(196,178,255,0.12)] bg-[#080520]/85 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6f78ff] text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] font-semibold text-[#f4f2ff]">CampaignPilot AI</span>
            </div>
            <p className="mt-3 max-w-md text-[13.5px] leading-[1.6] text-[rgba(236,232,255,0.65)]">
              Campaign orchestration, budget optimization, creative intelligence, and independent
              evaluation in one unified operations workspace.
            </p>
          </div>

          <div>
            <div
              className="text-[11px] uppercase tracking-[0.12em] text-[#8d94ff]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              Product
            </div>
            <ul className="mt-3 space-y-2 text-[13.5px] text-[rgba(236,232,255,0.72)]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('platform')}
                  className="hover:text-white"
                >
                  Platform Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="hover:text-white"
                >
                  How It Works
                </button>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div
              className="text-[11px] uppercase tracking-[0.12em] text-[#8d94ff]"
              style={{ fontFamily: "'Fira Code', monospace" }}
            >
              Features
            </div>
            <ul className="mt-3 space-y-2 text-[13.5px] text-[rgba(236,232,255,0.72)]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="hover:text-white"
                >
                  Campaign Management
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="hover:text-white"
                >
                  AI Evaluation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="hover:text-white"
                >
                  Performance Analytics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="hover:text-white"
                >
                  Evidence &amp; Reporting
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[rgba(196,178,255,0.1)] py-5 text-center text-[12px] text-[rgba(236,232,255,0.5)]">
          CampaignPilot AI Workspace
        </div>
      </footer>
    </div>
  );
}
