import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Globe, GitBranch, LoaderCircle, Play, Search, Sparkles, Terminal } from "lucide-react";
import { TARGET_ROLES, type UserProfile } from "../types";
import { Button, Panel } from "./ui";

export function AnalysisForm({
  user,
  onComplete,
  resetSignal,
  onSelectRepo,
}: {
  user: UserProfile;
  onComplete: (data?: { handle: string; role: string; report: any; repo: string; jobUrl?: string }) => void;
  resetSignal: number;
  onSelectRepo?: (repo: string) => void;
}) {
  const [handle, setHandle] = useState(user.username || "demo-candidate");
  const [role, setRole] = useState("Backend Developer");
  const [repo, setRepo] = useState("all");
  const [jobUrl, setJobUrl] = useState("");
  const [repos, setRepos] = useState<Array<{ name: string; language: string; description?: string; stars?: number }>>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [errors, setErrors] = useState<{ handle?: string; role?: string; jobUrl?: string }>({});
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [scanStage, setScanStage] = useState(0);
  const [success, setSuccess] = useState(false);
  const handleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user.username) {
      setHandle(user.username);
    }
  }, [user.username]);

  useEffect(() => {
    const trimmed = handle.trim();
    if (!trimmed) {
      setRepos([]);
      return;
    }
    setLoadingRepos(true);
    const timer = setTimeout(() => {
      fetch(`/api/repos?github_username=${encodeURIComponent(trimmed)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          setLoadingRepos(false);
          if (data && Array.isArray(data.repos) && data.repos.length > 0) {
            setRepos(data.repos);
            setRepo(data.repos[0].name);
            if (onSelectRepo) onSelectRepo(data.repos[0].name);
          } else {
            setRepos([]);
            setRepo("all");
          }
        })
        .catch(() => {
          setLoadingRepos(false);
          setRepos([]);
        });
    }, 450);
    return () => clearTimeout(timer);
  }, [handle, onSelectRepo]);

  useEffect(() => {
    if (resetSignal > 0) {
      setHandle(user.username || "demo-candidate");
      setRole("Backend Developer");
      setRepo("all");
      setJobUrl("");
      setErrors({});
      setSuccess(false);
      setStatusMsg("");
      setScanStage(0);
      setTimeout(() => handleRef.current?.focus(), 50);
    }
  }, [resetSignal, user.username]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: { handle?: string; role?: string; jobUrl?: string } = {};
    if (!handle.trim()) next.handle = "GitHub handle is required.";
    else if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(handle.trim())) next.handle = "Enter a valid GitHub username.";
    if (!role.trim()) next.role = "Target role is required.";
    if (jobUrl.trim() && !/^https?:\/\//i.test(jobUrl.trim())) next.jobUrl = "Job URL must start with http:// or https://";
    setErrors(next);
    setSuccess(false);
    if (Object.keys(next).length) return;

    setLoading(true);
    setScanStage(1);
    setStatusMsg(
      jobUrl.trim()
        ? "Scraping target job URL with Bright Data & initializing repository audit…"
        : "Submitting portfolio audit to Skill Trace engine…"
    );

    try {
      const postRes = await fetch("/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          github_username: handle.trim(),
          target_role: role.trim(),
          job_url: jobUrl.trim(),
          changedRepos: repo && repo !== "all" ? [repo] : [],
        }),
      });
      if (!postRes.ok) throw new Error("Backend rejected request");

      setScanStage(2);
      setStatusMsg(
        jobUrl.trim()
          ? "Extracting market requirements & verifying commit authorship…"
          : "Scanning repository trees, manifests, and source code citations…"
      );

      let attempts = 0;
      const interval = setInterval(async () => {
        attempts++;
        if (attempts === 2) setScanStage(3);
        try {
          const res = await fetch(`/report?github_username=${encodeURIComponent(handle.trim())}&format=json`);
          if (res.ok) {
            const report = await res.json();
            clearInterval(interval);
            setLoading(false);
            setScanStage(4);
            setSuccess(true);
            setStatusMsg(`Audit complete — ${report.summary?.total || report.skills?.length || 0} skills evaluated.`);
            onComplete({ handle: handle.trim(), role: role.trim(), report, repo, jobUrl: jobUrl.trim() });
          } else if (attempts >= 25) {
            clearInterval(interval);
            setLoading(false);
            setSuccess(true);
            onComplete();
          }
        } catch {
          if (attempts >= 25) {
            clearInterval(interval);
            setLoading(false);
            onComplete();
          }
        }
      }, 1500);
    } catch {
      setTimeout(() => {
        setLoading(false);
        setSuccess(true);
        onComplete();
      }, 1200);
    }
  };

  const stages = [
    "Queued",
    "Fetching Market Role",
    "Scanning Repository Trees",
    "Auditing Code & Authorship",
  ];

  return (
    <Panel className="overflow-hidden">
      {/* Developer Tool Header */}
      <div className="flex flex-col gap-2 border-b border-slate-200/80 px-5 py-4 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#6366F1]/12 text-[#6366F1] dark:text-[#818CF8]">
            <Terminal size={17} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">
              Repository Audit Configuration
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Select a GitHub handle, repository scope, and target role or live job posting URL.
            </p>
          </div>
        </div>
        {loadingRepos && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-1 text-[11px] font-medium text-[#0284C7] dark:text-[#38BDF8]">
            <LoaderCircle size={12} className="animate-spin" /> Fetching repositories…
          </span>
        )}
      </div>

      {/* Animated Scanning Beam when active */}
      {loading && (
        <div className="relative h-1 w-full overflow-hidden bg-slate-100 dark:bg-[#000000]">
          <div className="st-scan-beam h-full w-1/3 bg-gradient-to-r from-transparent via-[#38BDF8] to-[#6366F1]" />
        </div>
      )}

      <form onSubmit={submit} className="p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* GitHub Username */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="gh-handle">
              GitHub Username
            </label>
            <div className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#64748B]" />
              <input
                ref={handleRef}
                id="gh-handle"
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="e.g. torvalds"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
              />
            </div>
            {errors.handle && <p className="mt-1 text-xs text-[#FB7185]">{errors.handle}</p>}
          </div>

          {/* Repository Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="gh-repo">
              Repository Scope
            </label>
            {loadingRepos ? (
              <div className="h-10 w-full animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-[#27272A] dark:bg-[#18181D]/60" />
            ) : (
              <div className="relative">
                <GitBranch size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#64748B]" />
                <select
                  id="gh-repo"
                  value={repo}
                  onChange={(e) => {
                    setRepo(e.target.value);
                    if (onSelectRepo) onSelectRepo(e.target.value);
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                >
                  <option value="all">All Public Repositories ({repos.length || "Auto"})</option>
                  {repos.map((r) => (
                    <option key={r.name} value={r.name}>
                      {r.name} ({r.language})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Target Role */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="target-role">
              Target Career Role
            </label>
            <select
              id="target-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {errors.role && <p className="mt-1 text-xs text-[#FB7185]">{errors.role}</p>}
          </div>

          {/* Optional Live Job URL */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="job-url">
              Live Job URL <span className="text-slate-400 dark:text-[#64748B]">(Optional)</span>
            </label>
            <div className="relative">
              <Globe size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#64748B]" />
              <input
                id="job-url"
                type="url"
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="https://company.com/jobs/123"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
              />
            </div>
            {errors.jobUrl && <p className="mt-1 text-xs text-[#FB7185]">{errors.jobUrl}</p>}
          </div>
        </div>

        {/* Footer Actions & Live Progress Stages */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/80 pt-4 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {loading ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#38BDF8]">
                  <LoaderCircle size={14} className="animate-spin" />
                  {statusMsg}
                </span>
                <div className="hidden md:flex items-center gap-1.5 ml-2">
                  {stages.slice(1).map((st, idx) => {
                    const active = scanStage >= idx + 1;
                    return (
                      <span
                        key={st}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          active
                            ? "bg-[#6366F1]/15 text-[#818CF8] border border-[#6366F1]/30"
                            : "bg-slate-100 text-slate-400 dark:bg-[#000000] dark:text-[#64748B]"
                        }`}
                      >
                        {st}
                      </span>
                    );
                  })}
                </div>
              </div>
            ) : success && statusMsg ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-[#34D399]">
                <CheckCircle2 size={14} /> {statusMsg}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-[#64748B]">
                <Sparkles size={13} className="text-[#818CF8]" />
                {repos.length > 0
                  ? `${repos.length} public repositories detected for @${handle.trim()}`
                  : "Incremental Tree-SHA diffing enabled"}
              </span>
            )}
          </div>

          <Button type="submit" variant="primary" disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <>
                <LoaderCircle size={15} className="animate-spin" /> Scanning Portfolio…
              </>
            ) : (
              <>
                <Play size={14} /> Run Skill Trace Audit
              </>
            )}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
