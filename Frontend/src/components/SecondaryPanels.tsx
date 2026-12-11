import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  LoaderCircle,
  Radio,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import type { DialogKind, Requirement, UserProfile, WebhookLog } from "../types";
import { Button, Panel, StatusPill, UserAvatar } from "./ui";

export function WebhookPanel({
  complete,
  processing,
  logs,
  simulate,
  reset,
}: {
  complete: boolean;
  processing: boolean;
  logs: WebhookLog[];
  simulate: () => void;
  reset: () => void;
}) {
  const status = complete ? "COMPLETED" : processing ? "PROCESSING" : "WAITING";
  const statusColor = complete
    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-[#34D399]"
    : processing
      ? "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-[#FBBF24]"
      : "border-slate-200 bg-slate-100 text-slate-600 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#94A3B8]";

  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">
              Git Push Webhook Simulation
            </h2>
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${statusColor}`}>
              {status}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Preview how an incoming git commit triggers incremental SHA-8 diff evaluation on <code className="text-[#38BDF8]">/github-push</code>.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="primary" size="sm" onClick={simulate} disabled={processing || complete}>
            {processing ? <LoaderCircle size={14} className="animate-spin" /> : <Radio size={14} />}
            {complete ? "Webhook Complete" : processing ? "Processing…" : "Simulate Push Webhook"}
          </Button>
          <Button variant="secondary" size="sm" onClick={reset}>
            <RotateCcw size={14} /> Reset Demo
          </Button>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="overflow-x-auto rounded-xl border border-[#27272A] bg-[#000000] p-4 font-mono text-xs leading-6 text-slate-300">
          <div className="mb-3 flex items-center gap-1.5 border-b border-[#27272A] pb-3">
            <span className="size-2.5 rounded-full bg-rose-500/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-[10px] uppercase tracking-widest text-[#64748B]">
              Skill Trace webhook stream
            </span>
          </div>
          <div className="min-w-[520px]">
            {logs.map((log, index) => (
              <div
                key={`${log.time}-${index}`}
                className={
                  log.tone === "success"
                    ? "text-[#34D399]"
                    : log.tone === "active"
                      ? "text-[#38BDF8]"
                      : "text-[#94A3B8]"
                }
              >
                <span className="mr-3 text-[#64748B]">{log.time}</span>
                <span>
                  {log.tone === "success" ? "✓" : "›"} {log.text}
                </span>
              </div>
            ))}
            {processing && (
              <div className="animate-pulse">
                <span className="mr-3 text-[#64748B]">now</span>
                <span className="text-[#FBBF24]">› Slicing modified files &amp; evaluating incremental diff…</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}

export function HistoryPanel({ onSelectUser }: { onSelectUser?: (user: string, role: string) => void }) {
  const [rows, setRows] = useState([
    { repo: "all-repositories", role: "Backend Developer", date: "Today", score: "86%", user: "kunalchavan" },
    { repo: "public-repos", role: "Full Stack Engineer", date: "Yesterday", score: "75%", user: "octocat" },
  ]);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.history) && data.history.length > 0) {
          setRows(data.history);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <Panel className="overflow-hidden">
      <div className="border-b border-slate-200/80 p-5 dark:border-[#27272A]">
        <h2 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">Recent Analyses</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
          Completed comparisons saved in workspace — click any row to load its full report.
        </p>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-[#27272A]">
        {rows.map((row, idx) => (
          <button
            key={`${row.user || row.repo}-${idx}`}
            type="button"
            onClick={() => onSelectUser && onSelectUser(row.user || "kunalchavan", row.role || "Backend Developer")}
            className="grid w-full grid-cols-[1fr_auto] gap-3 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-[#18181D]/60 sm:grid-cols-4 sm:items-center"
          >
            <div>
              <span className="block text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">{row.repo}</span>
              {row.user && <span className="block text-xs text-slate-500 dark:text-[#64748B]">@{row.user}</span>}
            </div>
            <span className="hidden text-sm text-slate-600 dark:text-[#94A3B8] sm:block">{row.role}</span>
            <span className="hidden text-sm text-slate-500 dark:text-[#64748B] sm:block">{row.date}</span>
            <span className="justify-self-end rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-2.5 py-1 text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
              {row.score} match
            </span>
          </button>
        ))}
      </div>
    </Panel>
  );
}

export function InterviewDrillModal({
  isOpen,
  onClose,
  requirement,
  targetRole,
}: {
  isOpen: boolean;
  onClose: () => void;
  requirement: Requirement | null;
  targetRole: string;
}) {
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [questionData, setQuestionData] = useState<{
    question: string;
    focus_area: string;
    key_concepts?: string[];
    hint?: string;
  } | null>(null);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<{
    score: number;
    verdict: string;
    strengths: string[];
    improvements: string[];
    model_answer: string;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [error, setError] = useState("");

  const fetchQuestion = (req: Requirement) => {
    setLoadingQuestion(true);
    setEvaluation(null);
    setAnswer("");
    setError("");
    setShowHint(false);

    fetch("/api/interview/question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skill: req.name,
        repo: req.file ? req.file.split("/")[0] : "repository",
        path: req.file || "source.js",
        snippet: req.code || "",
        role: targetRole,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data && data.question) {
          setQuestionData(data);
        } else {
          setError("Could not generate interview question.");
        }
      })
      .catch((err) => {
        setError(`Failed to generate question: ${err.message}`);
      })
      .finally(() => setLoadingQuestion(false));
  };

  useEffect(() => {
    if (isOpen && requirement) {
      fetchQuestion(requirement);
    }
  }, [isOpen, requirement]);

  if (!isOpen || !requirement) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || answer.trim().length < 15) {
      setError("Please write at least a couple of sentences explaining your architectural choices.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: questionData?.question || "",
          snippet: requirement.code || "",
          answer: answer.trim(),
          skill: requirement.name,
          role: targetRole,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setEvaluation(data);
      } else {
        setError("Evaluation failed. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-[#27272A] dark:bg-[#09090B] st-animate-page">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-[#27272A]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#6366F1]/12 text-[#6366F1] dark:text-[#818CF8]">
              <Sparkles size={17} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-950 dark:text-[#F8FAFC]">Technical Code Defense Drill</h2>
                <span className="rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-2 py-0.5 text-[10px] font-bold text-[#6366F1] dark:text-[#818CF8]">
                  AI COACH
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Skill: <strong className="text-slate-900 dark:text-[#F8FAFC]">{requirement.name}</strong> ({targetRole})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drill"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-[#94A3B8] dark:hover:bg-[#18181D]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {loadingQuestion ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <LoaderCircle size={26} className="animate-spin text-[#6366F1]" />
              <p className="mt-3 text-xs text-slate-500 dark:text-[#94A3B8]">
                Generating architecture &amp; edge-case question from your code…
              </p>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-[#FB7185]">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              {questionData && (
                <div className="rounded-xl border border-[#6366F1]/25 bg-[#6366F1]/5 p-4 dark:bg-[#111114]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                      Focus: {questionData.focus_area || "Architecture & Trade-offs"}
                    </span>
                    {questionData.hint && (
                      <button
                        type="button"
                        onClick={() => setShowHint((v) => !v)}
                        className="text-[11px] font-medium text-[#818CF8] hover:underline"
                      >
                        {showHint ? "Hide hint" : "Show hint"}
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium leading-6 text-slate-900 dark:text-[#F8FAFC]">
                    {questionData.question}
                  </p>
                  {showHint && questionData.hint && (
                    <p className="mt-2.5 rounded-lg bg-slate-100 p-2.5 text-xs text-slate-600 dark:bg-[#000000] dark:text-[#94A3B8]">
                      Hint: {questionData.hint}
                    </p>
                  )}
                </div>
              )}

              {!evaluation ? (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <label className="block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">
                    Your Technical Explanation
                  </label>
                  <textarea
                    rows={5}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Explain your design decisions, scalability trade-offs, and edge-case handling…"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose}>
                      Close
                    </Button>
                    <Button type="submit" variant="primary" disabled={submitting}>
                      {submitting ? (
                        <>
                          <LoaderCircle size={14} className="animate-spin" /> Evaluating…
                        </>
                      ) : (
                        "Submit Answer"
                      )}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34D399]">
                        Evaluation Verdict
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                        {evaluation.verdict}
                      </p>
                    </div>
                    <span className="text-2xl font-bold text-emerald-600 dark:text-[#34D399]">
                      {evaluation.score}/10
                    </span>
                  </div>

                  {evaluation.strengths?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-[#F8FAFC]">Strengths</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                        {evaluation.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#34D399]" /> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.improvements?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-[#F8FAFC]">Improvements</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                        {evaluation.improvements.map((s, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <AlertCircle size={13} className="mt-0.5 shrink-0 text-[#FBBF24]" /> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.model_answer && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-5 text-slate-700 dark:border-[#27272A] dark:bg-[#111114] dark:text-[#94A3B8]">
                      <span className="mb-1 block font-semibold text-[#38BDF8]">Reference Model Answer</span>
                      {evaluation.model_answer}
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => fetchQuestion(requirement)}>
                      <RotateCcw size={14} /> Try Another Question
                    </Button>
                    <Button variant="primary" onClick={onClose}>
                      Done
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Dialog({
  kind,
  requirement,
  onClose,
  onSignOut,
  user,
  onUpdateUser,
}: {
  kind: Exclude<DialogKind, null>;
  requirement: Requirement;
  onClose: () => void;
  onSignOut: () => void;
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
}) {
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [formName, setFormName] = useState(user.name);
  const [formUsername, setFormUsername] = useState(user.username);
  const [formEmail, setFormEmail] = useState(user.email);
  const [formBio, setFormBio] = useState(user.bio || "");
  const [formAvatar, setFormAvatar] = useState(user.avatarUrl || "");

  useEffect(() => {
    setFormName(user.name);
    setFormUsername(user.username);
    setFormEmail(user.email);
    setFormBio(user.bio || "");
    setFormAvatar(user.avatarUrl || "");
    setSaved(false);
  }, [user, kind]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSaveProfile = () => {
    onUpdateUser({
      ...user,
      name: formName.trim() || user.name,
      username: formUsername.trim().toLowerCase() || user.username,
      email: formEmail.trim() || user.email,
      bio: formBio.trim(),
      avatarUrl: formAvatar.trim() || user.avatarUrl,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#27272A] dark:bg-[#09090B] st-animate-page">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-[#27272A]">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-[#F8FAFC]">
              {kind === "evidence" && `${requirement.name} — Full Code Proof`}
              {kind === "profile" && "Developer Profile"}
              {(kind === "settings" || kind === "preferences") && "Workspace Preferences"}
              {kind === "help" && "Skill Trace Documentation"}
              {kind === "signout" && "Sign Out"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-[#94A3B8] dark:hover:bg-[#18181D]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-5">
          {kind === "evidence" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#38BDF8]">{requirement.file}</span>
                <StatusPill status={requirement.status} />
              </div>
              <pre className="max-h-[420px] overflow-auto rounded-xl border border-[#27272A] bg-[#000000] p-4 font-mono text-xs leading-6 text-slate-200">
                <code>{requirement.code || "// No source snippet available"}</code>
              </pre>
              <p className="text-xs leading-5 text-slate-600 dark:text-[#94A3B8]">{requirement.explanation}</p>
            </div>
          )}

          {kind === "profile" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <UserAvatar user={user} className="size-12" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">{user.name}</p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    Signed in via {user.provider}
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#94A3B8]">Name</label>
                  <input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#94A3B8]">GitHub Handle</label>
                  <input
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#94A3B8]">Email</label>
                <input
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#94A3B8]">Bio</label>
                <input
                  value={formBio}
                  onChange={(e) => setFormBio(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSaveProfile}>
                  {saved ? <><Check size={14} /> Saved</> : "Save Profile"}
                </Button>
              </div>
            </div>
          )}

          {(kind === "settings" || kind === "preferences") && (
            <div className="space-y-4">
              <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-[#27272A]">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">Webhook Notifications</p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Show live status updates on /github-push events.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="size-4 accent-[#6366F1]"
                />
              </label>
              <div className="flex justify-end">
                <Button variant="primary" onClick={onClose}>
                  Done
                </Button>
              </div>
            </div>
          )}

          {kind === "help" && (
            <div className="space-y-3 text-xs leading-6 text-slate-600 dark:text-[#94A3B8]">
              <p>
                <strong className="text-slate-900 dark:text-[#F8FAFC]">1. Repository Auditing:</strong> Skill Trace queries live remote job postings and compares them against your public GitHub commits and manifests.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-[#F8FAFC]">2. Authorship Guard:</strong> Repositories are checked for fork ancestry and the 150-commit external contributor threshold.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-[#F8FAFC]">3. OAuth Configuration:</strong> Configure <code className="text-[#38BDF8]">GITHUB_CLIENT_ID</code>, <code className="text-[#38BDF8]">GITHUB_CLIENT_SECRET</code>, and <code className="text-[#38BDF8]">GOOGLE_CLIENT_ID</code> in <code className="text-[#38BDF8]">.env</code>.
              </p>
              <div className="flex justify-end pt-2">
                <Button variant="primary" onClick={onClose}>
                  Got it
                </Button>
              </div>
            </div>
          )}

          {kind === "signout" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-[#94A3B8]">
                Sign out of your current Skill Trace session? You can sign back in anytime.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
                <Button variant="danger" onClick={onSignOut}>
                  Sign Out
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
