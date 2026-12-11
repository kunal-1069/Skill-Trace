import {
  AlertCircle,
  Check,
  Circle,
  Download,
  FileCode2,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { Filter, Requirement, UserProfile } from "../types";
import { Button, Panel, StatusPill, UserAvatar } from "./ui";

export function Metrics({
  summary,
  webhookComplete,
}: {
  summary?: { total: number; demonstrated: number; partial: number; not_demonstrated: number };
  webhookComplete: boolean;
}) {
  const total = summary?.total ?? 12;
  const demonstrated = summary ? summary.demonstrated : webhookComplete ? 9 : 8;
  const partial = summary ? summary.partial : 2;
  const missing = summary ? summary.not_demonstrated : webhookComplete ? 1 : 2;

  const metrics = [
    {
      label: "Requirements Found",
      value: total,
      pct: 100,
      icon: Search,
      iconClass: "text-[#6366F1] bg-[#6366F1]/12 dark:text-[#818CF8]",
      barClass: "bg-[#6366F1]",
    },
    {
      label: "Demonstrated",
      value: demonstrated,
      pct: total ? Math.round((demonstrated / total) * 100) : 0,
      icon: Check,
      iconClass: "text-emerald-600 bg-emerald-500/12 dark:text-[#34D399]",
      barClass: "bg-[#34D399]",
    },
    {
      label: "Partial Match",
      value: partial,
      pct: total ? Math.round((partial / total) * 100) : 0,
      icon: Circle,
      iconClass: "text-amber-600 bg-amber-500/12 dark:text-[#FBBF24]",
      barClass: "bg-[#FBBF24]",
    },
    {
      label: "Skill Gaps",
      value: missing,
      pct: total ? Math.round((missing / total) * 100) : 0,
      icon: AlertCircle,
      iconClass: "text-rose-600 bg-rose-500/12 dark:text-[#FB7185]",
      barClass: "bg-[#FB7185]",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {metrics.map(({ label, value, pct, icon: Icon, iconClass, barClass }) => (
        <Panel key={label} hoverable className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">{label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">{value}</p>
            </div>
            <span className={`flex size-9 items-center justify-center rounded-xl ${iconClass}`}>
              <Icon size={17} />
            </span>
          </div>
          <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#000000]">
            <div
              className={`h-full rounded-full ${barClass} transition-all duration-700`}
              style={{ width: `${Math.min(100, Math.max(4, pct))}%` }}
            />
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function SkillInsightsOverview({
  user,
  handle,
  role,
  summary,
  requirements,
}: {
  user: UserProfile;
  handle: string;
  role: string;
  summary: { total: number; demonstrated: number; partial: number; not_demonstrated: number };
  requirements: Requirement[];
}) {
  const total = Math.max(1, summary.total || requirements.length);
  const readiness = Math.round(((summary.demonstrated + summary.partial * 0.5) / total) * 100);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readiness / 100) * circumference;

  const mandatoryReqs = requirements.filter((r) => r.level === "Mandatory");
  const mandatoryDone = mandatoryReqs.filter((r) => r.status === "Demonstrated").length;
  const preferredReqs = requirements.filter((r) => r.level === "Preferred");
  const preferredDone = preferredReqs.filter((r) => r.status === "Demonstrated").length;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Career Readiness & Profile Card */}
      <Panel className="p-5 lg:col-span-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar user={user} className="size-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">@{handle}</p>
              <p className="truncate text-xs text-slate-500 dark:text-[#94A3B8]">Target: {role}</p>
            </div>
          </div>

          {/* SVG Progress Ring */}
          <div className="relative flex size-20 shrink-0 items-center justify-center">
            <svg className="size-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-slate-100 dark:text-[#000000]"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="url(#st-readiness-grad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="st-readiness-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <span className="text-sm font-bold text-slate-950 dark:text-[#F8FAFC]">{readiness}%</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-[#27272A] dark:bg-[#000000]">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-[#94A3B8]">
            <TrendingUp size={14} className="text-[#38BDF8]" /> Career Readiness Index
          </span>
          <span className="font-semibold text-indigo-600 dark:text-[#818CF8]">
            {readiness >= 75 ? "Strong Fit" : readiness >= 45 ? "Developing Fit" : "Needs Evidence"}
          </span>
        </div>
      </Panel>

      {/* Skill Distribution Chart */}
      <Panel className="p-5 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">Skill Distribution &amp; Coverage</h3>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Breakdown across {total} market-derived technical requirements
            </p>
          </div>
          <span className="rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#6366F1] dark:text-[#818CF8]">
            Live Telemetry
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {[
            {
              label: "Strong Skills (Demonstrated)",
              count: summary.demonstrated,
              total,
              color: "bg-[#34D399]",
              text: "text-emerald-600 dark:text-[#34D399]",
            },
            {
              label: "Developing Skills (Partial)",
              count: summary.partial,
              total,
              color: "bg-[#FBBF24]",
              text: "text-amber-600 dark:text-[#FBBF24]",
            },
            {
              label: "Skill Gaps (Not Demonstrated)",
              count: summary.not_demonstrated,
              total,
              color: "bg-[#FB7185]",
              text: "text-rose-600 dark:text-[#FB7185]",
            },
          ].map((row) => {
            const pct = Math.round((row.count / total) * 100);
            return (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-[#94A3B8]">{row.label}</span>
                  <span className={`font-mono font-semibold ${row.text}`}>
                    {row.count}/{total} ({pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#000000]">
                  <div
                    className={`h-full rounded-full ${row.color} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500 dark:border-[#27272A] dark:text-[#94A3B8]">
          <span>
            Mandatory: <strong className="text-slate-900 dark:text-[#F8FAFC]">{mandatoryDone}/{mandatoryReqs.length}</strong>
          </span>
          <span>
            Preferred: <strong className="text-slate-900 dark:text-[#F8FAFC]">{preferredDone}/{preferredReqs.length}</strong>
          </span>
        </div>
      </Panel>
    </div>
  );
}

export function RequirementsPanel({
  requirements,
  selected,
  onSelect,
  filter,
  setFilter,
}: {
  requirements: Requirement[];
  selected: string;
  onSelect: (name: string) => void;
  filter: Filter;
  setFilter: (filter: Filter) => void;
}) {
  const visible = requirements.filter(
    (item) => filter === "All" || (filter === "Required" ? item.level === "Mandatory" : item.level === "Preferred")
  );

  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-200/80 p-5 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">Job Requirements</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
            Extracted from live remote market postings
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-[#27272A] dark:bg-[#000000]">
          {(["All", "Required", "Preferred"] as Filter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filter === item
                  ? "bg-white text-slate-950 shadow-xs dark:bg-[#18181D] dark:text-[#F8FAFC]"
                  : "text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[580px] space-y-2 overflow-y-auto p-3.5">
        {visible.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-[#64748B]">
            No requirements match this filter.
          </div>
        ) : (
          visible.map((item) => {
            const isSelected = selected === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onSelect(item.name)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all duration-150 ${
                  isSelected
                    ? "border-[#6366F1] bg-indigo-50/70 ring-1 ring-[#6366F1]/40 dark:border-[#6366F1] dark:bg-[#18181D]"
                    : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111114]/60 dark:hover:border-[#3B4E73] dark:hover:bg-[#18181D]/60"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
                      {item.level}
                      {item.jobCount ? ` · Mentioned in ${item.jobCount} live jobs` : ""}
                    </p>
                  </div>
                  <StatusPill status={item.status} />
                </div>
              </button>
            );
          })
        )}
      </div>
    </Panel>
  );
}

export function EvidencePanel({
  requirement,
  onView,
  onDownload,
  reportStatus,
  onStartInterview,
}: {
  requirement: Requirement;
  onView: () => void;
  onDownload: () => void;
  reportStatus: "idle" | "generating" | "done";
  onStartInterview?: (req: Requirement) => void;
}) {
  const hasEvidence = Boolean(requirement.file);

  return (
    <Panel className="flex min-h-[440px] flex-col overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-200/80 p-5 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">Repository Evidence</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
            Discrete code proof for <span className="font-medium text-slate-800 dark:text-[#F8FAFC]">{requirement.name}</span>
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onDownload}
          disabled={reportStatus === "generating"}
          className="w-full sm:w-auto"
        >
          {reportStatus === "generating" ? (
            <>
              <LoaderCircle size={14} className="animate-spin" /> Generating…
            </>
          ) : reportStatus === "done" ? (
            <>
              <Check size={14} className="text-[#34D399]" /> PDF Downloaded
            </>
          ) : (
            <>
              <Download size={14} /> Download PDF Report
            </>
          )}
        </Button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {hasEvidence ? (
          <>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2 font-mono text-xs font-medium text-slate-800 dark:text-[#F8FAFC]">
                <FileCode2 size={15} className="shrink-0 text-[#38BDF8]" />
                <span className="truncate">{requirement.file}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                    requirement.authorshipVerified !== false
                      ? "border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#0284C7] dark:text-[#38BDF8]"
                      : "border-rose-500/30 bg-rose-500/10 text-[#FB7185]"
                  }`}
                >
                  <ShieldCheck size={11} />
                  {requirement.authorshipVerified !== false ? "AUTHOR VERIFIED (<150 EXT)" : "EXTERNAL / CLONED"}
                </span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 dark:text-[#34D399]">
                  MATCH VERIFIED
                </span>
              </div>
            </div>

            <pre className="max-h-[340px] flex-1 overflow-auto rounded-xl border border-[#27272A] bg-[#000000] p-4 font-mono text-xs leading-6 text-slate-300">
              <code>{requirement.code}</code>
            </pre>

            <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600 dark:text-[#94A3B8]">
              {requirement.explanation}
            </p>

            {requirement.gapAdvice && (
              <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs leading-5 text-amber-800 dark:text-[#FBBF24]">
                <span className="mb-0.5 block font-semibold">AI Improvement Recommendation</span>
                {requirement.gapAdvice}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button variant="secondary" size="sm" onClick={onView}>
                <FileCode2 size={14} /> Expand Code View
              </Button>
              {onStartInterview && (
                <Button variant="primary" size="sm" onClick={() => onStartInterview(requirement)}>
                  <Sparkles size={14} /> Interview Me on This Code
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <span className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-[#FB7185]">
              <AlertCircle size={22} />
            </span>
            <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-0.5 text-[10px] font-semibold tracking-wide text-[#FB7185]">
              NO EVIDENCE IN CURRENT REPOS
            </span>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-600 dark:text-[#94A3B8]">
              {requirement.explanation}
            </p>
            {requirement.gapAdvice && (
              <div className="mt-4 max-w-md rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-left text-xs leading-5 text-amber-800 dark:text-[#FBBF24]">
                <span className="mb-1 block font-semibold">Recommended Action</span>
                {requirement.gapAdvice}
              </div>
            )}
            {onStartInterview && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onStartInterview(requirement)}
                className="mt-5"
              >
                <Sparkles size={14} className="text-[#818CF8]" /> Practice {requirement.name} Interview Drill
              </Button>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}
