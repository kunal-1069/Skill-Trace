import {
  ArrowRight,
  CheckCircle2,
  Code2,
  FileCode2,
  GitBranch,
  Layers,
  Moon,
  Radio,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  Zap,
} from "lucide-react";
import { Button, ScrollReveal, SkillTraceLogo } from "./ui";

export function LandingPage({
  onGetStarted,
  onSignInClick,
  theme,
  onToggleTheme,
}: {
  onGetStarted: () => void;
  onSignInClick: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#000000] dark:text-[#F8FAFC] selection:bg-indigo-500/30">
      {/* Sticky Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-[#27272A]/80 st-glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <SkillTraceLogo size={34} />
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                Skill Trace
              </span>
              <span className="hidden sm:inline-flex items-center rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-[#818CF8]">
                AI Platform
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-[#94A3B8]">
            <a href="#features" className="transition hover:text-slate-950 dark:hover:text-[#F8FAFC]">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-slate-950 dark:hover:text-[#F8FAFC]">
              How It Works
            </a>
            <a href="#verification" className="transition hover:text-slate-950 dark:hover:text-[#F8FAFC]">
              Authorship Guard
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-[#27272A] dark:bg-[#111114] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Button variant="ghost" size="sm" onClick={onSignInClick} className="hidden sm:inline-flex">
              Sign In
            </Button>
            <Button variant="primary" size="sm" onClick={onGetStarted}>
              Analyze My GitHub <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-[#27272A]/60">
        <div className="pointer-events-none absolute inset-0 st-grid-bg opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#6366F1]/20 via-[#38BDF8]/15 to-[#22D3EE]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="st-animate-page lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:text-[#818CF8]">
                <Sparkles size={13} className="text-[#38BDF8]" />
                Evidence-Backed Developer Intelligence
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 dark:text-[#F8FAFC] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                Turn Your GitHub Activity Into{" "}
                <span className="bg-gradient-to-r from-[#6366F1] via-[#38BDF8] to-[#22D3EE] bg-clip-text text-transparent st-animate-gradient">
                  Career Intelligence.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 dark:text-[#94A3B8] sm:text-lg">
                Skill Trace audits your real public commits against live job market requirements, verifies original authorship, pinpoints skill gaps, and generates line-level code citations recruiters trust.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button variant="primary" size="lg" onClick={onGetStarted} className="px-6 shadow-lg shadow-indigo-500/25">
                  Analyze My GitHub <ArrowRight size={16} />
                </Button>
                <a
                  href="#features"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F8FAFC] dark:hover:bg-[#18181D]"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#34D399]" /> Live Job Market Taxonomy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#34D399]" /> Line-Level Code Citations
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#34D399]" /> 150-Commit Authorship Guard
                </span>
              </div>
            </div>

            {/* Hero Visual Representation */}
            <div className="relative lg:col-span-6">
              <div className="relative rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-2xl dark:border-[#27272A] dark:bg-[#09090B]/95">
                {/* Window Chrome */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-[#27272A]">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-rose-400/80" />
                    <span className="size-2.5 rounded-full bg-amber-400/80" />
                    <span className="size-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 font-mono text-xs text-slate-500 dark:text-[#94A3B8]">
                      Skill Trace · audit-engine
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-[#34D399]">
                    <span className="size-1.5 rounded-full bg-[#34D399] animate-pulse" />
                    Verified Proof
                  </span>
                </div>

                {/* Animated Skill Indicators */}
                <div className="mt-4 space-y-3">
                  {[
                    {
                      skill: "PostgreSQL & Relational Modeling",
                      file: "src/db/schema.sql · L12",
                      pct: 94,
                      status: "Demonstrated",
                      bar: "from-[#34D399] to-[#22D3EE]",
                      badge: "bg-emerald-500/10 text-[#34D399] border-emerald-500/20",
                    },
                    {
                      skill: "REST API Architecture",
                      file: "src/routes/projects.ts · L45",
                      pct: 88,
                      status: "Demonstrated",
                      bar: "from-[#6366F1] to-[#38BDF8]",
                      badge: "bg-emerald-500/10 text-[#34D399] border-emerald-500/20",
                    },
                    {
                      skill: "CI/CD & Containerization",
                      file: ".github/workflows/checks.yml · L8",
                      pct: 58,
                      status: "Partial",
                      bar: "from-[#FBBF24] to-[#F59E0B]",
                      badge: "bg-amber-500/10 text-[#FBBF24] border-amber-500/20",
                    },
                  ].map((item) => (
                    <div
                      key={item.skill}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-[#27272A] dark:bg-[#111114]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">{item.skill}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-[#64748B]">{item.file}</p>
                        </div>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${item.badge}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#000000]">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${item.bar} transition-all duration-700`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Code Snippet Preview */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-[#000000] p-3.5 font-mono text-[11px] leading-5 text-slate-300 dark:border-[#27272A]">
                  <div className="mb-1.5 flex items-center justify-between text-[10px] text-[#64748B]">
                    <span>AI Citation · api-backend/src/db/schema.sql</span>
                    <span className="text-[#38BDF8]">SHA 4f8a2c1</span>
                  </div>
                  <code>
                    <span className="text-[#818CF8]">CREATE TABLE</span> projects (id <span className="text-[#22D3EE]">UUID PRIMARY KEY</span>, owner_id <span className="text-[#22D3EE]">UUID NOT NULL</span>);
                  </code>
                </div>
              </div>

              {/* Floating Analytical Card 1 */}
              <div className="st-animate-float hidden sm:flex absolute -left-6 -bottom-5 items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl dark:border-[#27272A] dark:bg-[#18181D]/95">
                <span className="flex size-9 items-center justify-center rounded-lg bg-[#6366F1]/15 text-[#6366F1] dark:text-[#818CF8]">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">Authorship Verified</p>
                  <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Fork &amp; 150-commit filter passed</p>
                </div>
              </div>

              {/* Floating Analytical Card 2 */}
              <div className="st-animate-float-delayed hidden sm:flex absolute -right-4 -top-5 items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl dark:border-[#27272A] dark:bg-[#18181D]/95">
                <span className="flex size-9 items-center justify-center rounded-lg bg-[#22D3EE]/15 text-[#0284C7] dark:text-[#22D3EE]">
                  <Zap size={18} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">87% Role Readiness</p>
                  <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Backend Developer benchmark</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6366F1] dark:text-[#38BDF8]">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
              Built for verifiable engineering proof
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-[#94A3B8]">
              Every score is anchored to real repository files, commit history, and live remote job requirements.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: GitBranch,
              title: "Incremental Tree-SHA Scanning",
              desc: "Inspects only changed files across commits while preserving verified historical evidence.",
              accent: "text-[#6366F1] bg-[#6366F1]/10",
            },
            {
              icon: Layers,
              title: "Live Job Market Taxonomy",
              desc: "Queries real remote postings and optional job URLs to benchmark skills against actual hiring demand.",
              accent: "text-[#38BDF8] bg-[#38BDF8]/10",
            },
            {
              icon: FileCode2,
              title: "Line-Level Code Citations",
              desc: "Links every demonstrated or partial skill directly to the exact file path, line number, and snippet.",
              accent: "text-[#34D399] bg-[#34D399]/10",
            },
            {
              icon: ShieldCheck,
              title: "Multi-Layer Authorship Guard",
              desc: "Detects forked repos, external 150+ commit libraries, and single-commit velocity anomalies.",
              accent: "text-[#22D3EE] bg-[#22D3EE]/10",
            },
            {
              icon: Terminal,
              title: "AI Technical Interview Drill",
              desc: "Challenges you on your own repository snippets with architecture and edge-case questions.",
              accent: "text-[#818CF8] bg-[#818CF8]/10",
            },
            {
              icon: Radio,
              title: "Real-Time Push Webhooks",
              desc: "Listens on /github-push to trigger instant reassessment loops and PDF report updates.",
              accent: "text-[#FBBF24] bg-[#FBBF24]/10",
            },
          ].map((feat, idx) => (
            <ScrollReveal key={feat.title} delayMs={idx * 60}>
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/50 dark:border-[#27272A] dark:bg-[#111114] dark:hover:border-[#6366F1]/50">
                <span className={`inline-flex size-10 items-center justify-center rounded-xl ${feat.accent}`}>
                  <feat.icon size={20} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-950 dark:text-[#F8FAFC]">{feat.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-[#94A3B8]">{feat.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section
        id="workflow"
        className="border-y border-slate-200/80 bg-slate-100/70 py-20 dark:border-[#27272A]/70 dark:bg-[#09090B]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#6366F1] dark:text-[#38BDF8]">
                  Workflow
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                  From repository push to verified career proof
                </h2>
              </div>
              <Button variant="primary" onClick={onGetStarted}>
                Start Free Audit <ArrowRight size={15} />
              </Button>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Connect GitHub & Target Role",
                desc: "Authenticate with GitHub, Google, or email and select your target engineering role or job posting URL.",
              },
              {
                step: "02",
                title: "Automated Code & Market Audit",
                desc: "Skill Trace scans manifests, source files, and commit authorship against live market requirements.",
              },
              {
                step: "03",
                title: "Close Gaps & Export Proof",
                desc: "Inspect line-level evidence, practice AI interview drills on your code, and download verifiable PDF reports.",
              },
            ].map((item, idx) => (
              <ScrollReveal key={item.step} delayMs={idx * 80}>
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
                  <span className="font-mono text-xs font-bold text-[#6366F1] dark:text-[#38BDF8]">STEP {item.step}</span>
                  <h3 className="mt-3 text-lg font-semibold text-slate-950 dark:text-[#F8FAFC]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-[#94A3B8]">{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Verification CTA Banner */}
      <section id="verification" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-[#09090B] via-[#111114] to-[#18181D] p-8 text-white shadow-2xl sm:p-12">
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#22D3EE]">
                  <Code2 size={14} /> Ready for Developers, Students &amp; Recruiters
                </div>
                <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Prove your engineering skills with real code evidence.
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#94A3B8]">
                  Launch your first GitHub portfolio audit in seconds and export a recruiter-ready PDF report.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" size="lg" onClick={onGetStarted}>
                  Analyze My GitHub <ArrowRight size={16} />
                </Button>
                <Button variant="secondary" size="lg" onClick={onSignInClick} className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/20">
                  Sign In
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 dark:border-[#27272A]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-[#64748B] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <SkillTraceLogo size={22} />
            <span className="font-semibold text-slate-700 dark:text-[#94A3B8]">Skill Trace</span>
            <span>· AI Career Intelligence</span>
          </div>
          <p>Preserving verifiable, evidence-backed engineering assessments.</p>
        </div>
      </footer>
    </div>
  );
}
