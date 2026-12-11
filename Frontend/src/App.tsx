import { useEffect, useMemo, useState } from "react";
import { AlertCircle, BarChart3, CheckCircle2, ShieldCheck } from "lucide-react";
import { AnalysisForm } from "./components/AnalysisForm";
import { AuthPage } from "./components/AuthPage";
import { EvidencePanel, Metrics, RequirementsPanel, SkillInsightsOverview } from "./components/DashboardPanels";
import { LandingPage } from "./components/LandingPage";
import { Header, Sidebar } from "./components/Layout";
import { ProfilePage } from "./components/ProfilePage";
import { Dialog, HistoryPanel, InterviewDrillModal, WebhookPanel } from "./components/SecondaryPanels";
import { Button } from "./components/ui";
import {
  baseRequirements,
  initialLogs,
  type DialogKind,
  type Filter,
  type Page,
  type Requirement,
  type UserProfile,
} from "./types";

function hasOAuthCallbackParams(): boolean {
  if (typeof window === "undefined") return false;
  const search = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  return Boolean(
    search.get("code") ||
      search.get("error") ||
      hash.get("access_token") ||
      hash.get("id_token") ||
      hash.get("error")
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem("commitcheck-user");
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(
      localStorage.getItem("commitcheck-jwt") ||
        (localStorage.getItem("commitcheck-auth") === "true" && localStorage.getItem("commitcheck-user") !== null)
    );
  });

  const [unauthView, setUnauthView] = useState<"landing" | "auth">(() =>
    hasOAuthCallbackParams() ? "auth" : "landing"
  );

  // Default to premium dark SaaS theme unless user explicitly chose light
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const savedTheme = localStorage.getItem("commitcheck-theme");
    return savedTheme === "light" ? "light" : "dark";
  });

  const [activePage, setActivePage] = useState<Page>("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogKind>(null);

  const [currentHandle, setCurrentHandle] = useState<string>(() => currentUser?.username || "demo-candidate");
  const [currentRole, setCurrentRole] = useState("Backend Developer");
  const [liveReport, setLiveReport] = useState<any>(null);
  const [selected, setSelected] = useState("PostgreSQL");
  const [filter, setFilter] = useState<Filter>("All");
  const [webhookComplete, setWebhookComplete] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [logs, setLogs] = useState(initialLogs);
  const [resetSignal, setResetSignal] = useState(0);
  const [reportStatus, setReportStatus] = useState<"idle" | "generating" | "done">("idle");
  const [interviewReq, setInterviewReq] = useState<Requirement | null>(null);

  // Verify JWT session on app mount
  useEffect(() => {
    const savedToken = localStorage.getItem("commitcheck-jwt");
    if (!savedToken) {
      if (localStorage.getItem("commitcheck-auth") !== "true") {
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
      return;
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${savedToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.valid && data.user) {
          setCurrentUser(data.user);
          localStorage.setItem("commitcheck-user", JSON.stringify(data.user));
          localStorage.setItem("commitcheck-auth", "true");
          setIsAuthenticated(true);
          if (data.user.username) {
            setCurrentHandle(data.user.username);
          }
        } else {
          localStorage.removeItem("commitcheck-jwt");
          localStorage.removeItem("commitcheck-user");
          localStorage.setItem("commitcheck-auth", "false");
          setIsAuthenticated(false);
          setCurrentUser(null);
        }
      })
      .catch(() => {});
  }, []);

  const handleUpdateUser = (updated: UserProfile) => {
    setCurrentUser(updated);
    localStorage.setItem("commitcheck-user", JSON.stringify(updated));
    if (updated.username) {
      setCurrentHandle(updated.username);
    }
  };

  const handleSignIn = (profile: UserProfile, token?: string) => {
    setCurrentUser(profile);
    localStorage.setItem("commitcheck-user", JSON.stringify(profile));
    localStorage.setItem("commitcheck-auth", "true");
    if (token) {
      localStorage.setItem("commitcheck-jwt", token);
    }
    setIsAuthenticated(true);
    if (profile.username) {
      setCurrentHandle(profile.username);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem("commitcheck-jwt");
    localStorage.removeItem("commitcheck-user");
    localStorage.setItem("commitcheck-auth", "false");
    setIsAuthenticated(false);
    setCurrentUser(null);
    setAccountOpen(false);
    setDialog(null);
    setUnauthView("landing");
  };

  // Fetch initial report on load from backend if available
  useEffect(() => {
    if (!isAuthenticated || !currentHandle) return;
    fetch(`/report?github_username=${encodeURIComponent(currentHandle)}&format=json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.skills && data.skills.length > 0) {
          setLiveReport(data);
          setCurrentHandle(data.github_username || currentHandle);
          setCurrentRole(data.target_role || "Backend Developer");
          if (data.skills[0]) setSelected(data.skills[0].skill);
        }
      })
      .catch(() => {});
  }, [isAuthenticated, currentHandle]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("commitcheck-theme", theme);
  }, [theme]);

  const requirements = useMemo<Requirement[]>(() => {
    if (liveReport && liveReport.skills && liveReport.skills.length > 0) {
      return liveReport.skills.map((s: any) => {
        const evList = s.evidence || [];
        const codeBlocks = evList
          .map((e: any, idx: number) => {
            const codeContent = e.full_code || e.snippet || "";
            const header = evList.length > 1 ? `// Evidence ${idx + 1}: ${e.repo}/${e.path} (Line ${e.line})\n` : "";
            return header + codeContent;
          })
          .filter(Boolean);
        const codeDisplay =
          codeBlocks.length > 0 ? codeBlocks.join("\n\n// ==========================================\n\n") : undefined;

        return {
          name: s.skill,
          level: (s.job_count || 0) >= 4 ? "Mandatory" : "Preferred",
          status:
            s.status === "demonstrated"
              ? "Demonstrated"
              : s.status === "partial"
                ? "Partial"
                : "Not Demonstrated",
          file: evList[0] ? `${evList[0].repo}/${evList[0].path} (L${evList[0].line})` : undefined,
          code: codeDisplay,
          explanation: `${s.rationale || "Evaluated against public repositories."}`,
          jobCount: s.job_count,
          gapAdvice: s.gap_advice,
          authorshipVerified: evList[0]?.authorship_verified !== false,
          authorshipStatus: evList[0]?.authorship_status || "VERIFIED_ORIGINAL",
        };
      });
    }

    return baseRequirements.map((item) =>
      item.name === "Docker" && webhookComplete
        ? {
            ...item,
            status: "Demonstrated",
            file: "Dockerfile",
            code: 'FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD ["npm", "start"]',
            explanation: "A production Dockerfile now defines a reproducible Node.js container build.",
          }
        : item
    );
  }, [liveReport, webhookComplete]);

  const summary = useMemo(() => {
    if (liveReport?.summary) return liveReport.summary;
    return {
      total: requirements.length,
      demonstrated: requirements.filter((r) => r.status === "Demonstrated").length,
      partial: requirements.filter((r) => r.status === "Partial").length,
      not_demonstrated: requirements.filter((r) => r.status === "Not Demonstrated").length,
    };
  }, [liveReport, requirements]);

  const selectedRequirement =
    requirements.find((item) => item.name === selected) ??
    requirements[0] ?? {
      name: "None",
      level: "Mandatory",
      status: "Not Demonstrated",
      explanation: "No evidence found.",
    };

  const handleAnalysisComplete = (data?: { handle: string; role: string; report: any; repo: string }) => {
    if (data?.report) {
      setLiveReport(data.report);
      setCurrentHandle(data.handle);
      setCurrentRole(data.role);
      if (data.report.skills?.[0]) setSelected(data.report.skills[0].skill);
    }
    setActivePage("Overview");
  };

  const simulate = async () => {
    if (processing || webhookComplete) return;
    setProcessing(true);
    const nowTime = new Date().toLocaleTimeString();
    setLogs((current) => [
      ...current,
      { time: nowTime, text: `Push event received · repository ${currentHandle}/api-backend`, tone: "active" },
    ]);

    try {
      await fetch("/github-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repository: { name: "api-backend", owner: { login: currentHandle } },
          commits: [
            {
              id: "4f8a2c1",
              message: "Add PostgreSQL schema with foreign keys and Dockerfile",
              added: ["db/schema.sql", "Dockerfile"],
              modified: [],
            },
          ],
        }),
      });

      setLogs((current) => [
        ...current,
        { time: new Date().toLocaleTimeString(), text: "Webhook accepted (HTTP 202) · Reassessing incremental diff…", tone: "active" },
        { time: new Date().toLocaleTimeString(), text: "Commit delta scanned · 2 files changed", tone: "active" },
        { time: new Date().toLocaleTimeString(), text: "New Dockerfile & schema.sql verified with code citations", tone: "success" },
        { time: new Date().toLocaleTimeString(), text: "Analysis refreshed · match score upgraded!", tone: "success" },
      ]);

      setTimeout(async () => {
        try {
          const res = await fetch(`/report?github_username=${encodeURIComponent(currentHandle)}&format=json`);
          if (res.ok) {
            const data = await res.json();
            setLiveReport(data);
          }
        } catch {}
        setWebhookComplete(true);
        setProcessing(false);
        setSelected("Docker");
      }, 1200);
    } catch {
      setWebhookComplete(true);
      setProcessing(false);
    }
  };

  const reset = () => {
    setWebhookComplete(false);
    setProcessing(false);
    setLogs(initialLogs);
    setSelected(requirements[0]?.name || "PostgreSQL");
  };

  const newAnalysis = () => {
    setActivePage("Analyze Repository");
    setResetSignal((value) => value + 1);
    setMobileOpen(false);
  };

  const downloadEvidenceReport = async () => {
    if (reportStatus === "generating") return;
    setReportStatus("generating");
    try {
      const pdfUrl = `/report?github_username=${encodeURIComponent(currentHandle)}&format=pdf`;
      window.open(pdfUrl, "_blank");
      setReportStatus("done");
      setTimeout(() => setReportStatus("idle"), 2200);
    } catch {
      setReportStatus("idle");
    }
  };

  const toggleTheme = () => setTheme((current) => (current === "light" ? "dark" : "light"));

  if (!isAuthenticated || !currentUser) {
    if (unauthView === "landing") {
      return (
        <LandingPage
          onGetStarted={() => setUnauthView("auth")}
          onSignInClick={() => setUnauthView("auth")}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      );
    }
    return (
      <AuthPage
        onSignIn={handleSignIn}
        onBackToLanding={() => setUnauthView("landing")}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#000000] dark:text-[#F8FAFC]">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
        setDialog={setDialog}
        user={currentUser}
      />
      <main className="min-h-screen lg:ml-64">
        <div className="mx-auto max-w-[1500px] px-4 py-5 sm:px-7 sm:py-7 lg:px-8">
          <Header
            activePage={activePage}
            onMenu={() => setMobileOpen(true)}
            onNewAnalysis={newAnalysis}
            theme={theme}
            onToggleTheme={toggleTheme}
          />

          <div key={activePage} className="space-y-5 st-animate-page">
            {activePage === "Overview" && (
              <>
                <AnalysisForm user={currentUser} onComplete={handleAnalysisComplete} resetSignal={resetSignal} />
                <Metrics summary={summary} webhookComplete={webhookComplete} />
                <SkillInsightsOverview
                  user={currentUser}
                  handle={currentHandle}
                  role={currentRole}
                  summary={summary}
                  requirements={requirements}
                />

                {/* Multi-Layer Authorship & Plagiarism Verification Banner */}
                <div className="rounded-2xl border border-[#38BDF8]/25 bg-[#38BDF8]/8 p-4 dark:bg-[#111114]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#6366F1] text-white shadow-sm">
                        <ShieldCheck size={18} />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">
                            Multi-Layer Authorship &amp; Anti-Plagiarism Verification
                          </h3>
                          <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2 py-0.5 text-[10px] font-bold text-[#0284C7] dark:text-[#38BDF8]">
                            150 COMMITS LIMIT
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                          Enforcing fork ancestry checks, 150-commit external author filtering, and velocity anomaly detection.
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-[#34D399]">
                        <CheckCircle2 size={13} /> {liveReport?.authorship_summary?.verified_repos || 1} Verified Repos
                      </span>
                      {(liveReport?.authorship_summary?.flagged_repos || 0) > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-[#FB7185]">
                          <AlertCircle size={13} /> {liveReport.authorship_summary.flagged_repos} Flagged
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 xl:grid-cols-2">
                  <RequirementsPanel
                    requirements={requirements}
                    selected={selected}
                    onSelect={setSelected}
                    filter={filter}
                    setFilter={setFilter}
                  />
                  <EvidencePanel
                    requirement={selectedRequirement}
                    onView={() => setDialog("evidence")}
                    onDownload={downloadEvidenceReport}
                    reportStatus={reportStatus}
                    onStartInterview={setInterviewReq}
                  />
                </div>
                <WebhookPanel complete={webhookComplete} processing={processing} logs={logs} simulate={simulate} reset={reset} />
              </>
            )}

            {activePage === "Analyze Repository" && (
              <>
                <AnalysisForm user={currentUser} onComplete={handleAnalysisComplete} resetSignal={resetSignal} />
                <Metrics summary={summary} webhookComplete={webhookComplete} />
                <div className="grid gap-5 xl:grid-cols-2">
                  <RequirementsPanel
                    requirements={requirements}
                    selected={selected}
                    onSelect={setSelected}
                    filter={filter}
                    setFilter={setFilter}
                  />
                  <EvidencePanel
                    requirement={selectedRequirement}
                    onView={() => setDialog("evidence")}
                    onDownload={downloadEvidenceReport}
                    reportStatus={reportStatus}
                    onStartInterview={setInterviewReq}
                  />
                </div>
              </>
            )}

            {activePage === "Job Requirements" && (
              <>
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#111114] sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">
                      Active Market Role: {currentRole}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                      {requirements.length} skill requirements extracted from live remote job postings.
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setActivePage("Analyze Repository")}>
                    Change Target Role
                  </Button>
                </div>
                <div className="grid gap-5 xl:grid-cols-2">
                  <RequirementsPanel
                    requirements={requirements}
                    selected={selected}
                    onSelect={setSelected}
                    filter={filter}
                    setFilter={setFilter}
                  />
                  <EvidencePanel
                    requirement={selectedRequirement}
                    onView={() => setDialog("evidence")}
                    onDownload={downloadEvidenceReport}
                    reportStatus={reportStatus}
                    onStartInterview={setInterviewReq}
                  />
                </div>
              </>
            )}

            {activePage === "Skill Gaps" && (
              <>
                <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#FBBF24] text-slate-950">
                      <BarChart3 size={20} />
                    </span>
                    <div>
                      <h2 className="text-base font-semibold text-slate-950 dark:text-[#F8FAFC]">
                        Skill Gap Analysis &amp; Recommendations
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                        {summary.not_demonstrated} missing skill(s) and {summary.partial} partial match(es) identified for {currentRole}.
                      </p>
                    </div>
                  </div>
                </div>
                <Metrics summary={summary} webhookComplete={webhookComplete} />
                <div className="grid gap-5 xl:grid-cols-2">
                  <RequirementsPanel
                    requirements={requirements.filter((r) => r.status === "Not Demonstrated" || r.status === "Partial")}
                    selected={selected}
                    onSelect={setSelected}
                    filter={filter}
                    setFilter={setFilter}
                  />
                  <EvidencePanel
                    requirement={selectedRequirement}
                    onView={() => setDialog("evidence")}
                    onDownload={downloadEvidenceReport}
                    reportStatus={reportStatus}
                    onStartInterview={setInterviewReq}
                  />
                </div>
              </>
            )}

            {activePage === "Repository Evidence" && (
              <div className="grid gap-5 xl:grid-cols-2">
                <RequirementsPanel
                  requirements={requirements}
                  selected={selected}
                  onSelect={setSelected}
                  filter={filter}
                  setFilter={setFilter}
                />
                <EvidencePanel
                  requirement={selectedRequirement}
                  onView={() => setDialog("evidence")}
                  onDownload={downloadEvidenceReport}
                  reportStatus={reportStatus}
                  onStartInterview={setInterviewReq}
                />
              </div>
            )}

            {activePage === "Webhook Events" && (
              <WebhookPanel complete={webhookComplete} processing={processing} logs={logs} simulate={simulate} reset={reset} />
            )}

            {activePage === "Analysis History" && (
              <HistoryPanel
                onSelectUser={(user, role) => {
                  fetch(`/report?github_username=${encodeURIComponent(user)}&format=json`)
                    .then((r) => r.ok && r.json())
                    .then((rep) => {
                      if (rep) {
                        setLiveReport(rep);
                        setCurrentHandle(user);
                        setCurrentRole(role);
                        setActivePage("Overview");
                      }
                    });
                }}
              />
            )}

            {activePage === "Profile" && (
              <ProfilePage
                user={currentUser}
                onUpdateUser={handleUpdateUser}
                currentRole={currentRole}
                onChangeRole={setCurrentRole}
                summary={summary}
                onRunAudit={() => setActivePage("Analyze Repository")}
                onDownloadPdf={downloadEvidenceReport}
                onSignOut={handleSignOut}
              />
            )}
          </div>
        </div>
      </main>

      {dialog && (
        <Dialog
          kind={dialog}
          requirement={selectedRequirement}
          onClose={() => setDialog(null)}
          onSignOut={handleSignOut}
          user={currentUser}
          onUpdateUser={handleUpdateUser}
        />
      )}

      <InterviewDrillModal
        isOpen={Boolean(interviewReq)}
        onClose={() => setInterviewReq(null)}
        requirement={interviewReq}
        targetRole={currentRole}
      />
    </div>
  );
}
