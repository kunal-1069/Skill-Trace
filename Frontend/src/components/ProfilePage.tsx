import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileJson,
  GitBranch,
  LoaderCircle,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
} from "lucide-react";
import { TARGET_ROLES, type UserProfile } from "../types";
import { Button, GitHubIcon, GoogleIcon, Panel, UserAvatar } from "./ui";

type RepoItem = {
  name: string;
  description: string;
  language: string;
  fork: boolean;
  stars: number;
  updated_at: string;
};

type AuthorshipSummary = {
  audited_repos: number;
  verified_repos: number;
  flagged_repos: number;
  external_threshold: number;
};

export function ProfilePage({
  user,
  onUpdateUser,
  currentRole,
  onChangeRole,
  summary,
  onRunAudit,
  onDownloadPdf,
  onSignOut,
}: {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  currentRole: string;
  onChangeRole: (role: string) => void;
  summary: { total: number; demonstrated: number; partial: number; not_demonstrated: number };
  onRunAudit: () => void;
  onDownloadPdf: () => void;
  onSignOut: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [bio, setBio] = useState(user.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [targetRole, setTargetRole] = useState(currentRole);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [syncError, setSyncError] = useState("");

  const [repos, setRepos] = useState<RepoItem[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [publicRepoCount, setPublicRepoCount] = useState<number | null>(null);
  const [authorship, setAuthorship] = useState<AuthorshipSummary | null>(null);

  useEffect(() => {
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setBio(user.bio || "");
    setAvatarUrl(user.avatarUrl || "");
  }, [user]);

  useEffect(() => {
    setTargetRole(currentRole);
  }, [currentRole]);

  // Load live GitHub repos & authorship summary for user.username
  useEffect(() => {
    const handle = (user.username || "").trim();
    if (!handle) return;

    setLoadingRepos(true);
    fetch(`/api/repos?github_username=${encodeURIComponent(handle)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.repos)) {
          setRepos(d.repos);
          setPublicRepoCount(d.repos.length);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingRepos(false));

    fetch(`/api/authorship?github_username=${encodeURIComponent(handle)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.audited_repos === "number") {
          setAuthorship(d);
        }
      })
      .catch(() => {});
  }, [user.username]);

  const handleSyncGitHub = async () => {
    const handle = username.trim();
    if (!handle) {
      setSyncError("Enter a GitHub username to sync.");
      return;
    }
    setSyncing(true);
    setSyncError("");
    setSyncMsg("");
    try {
      const res = await fetch(`/api/user?github_username=${encodeURIComponent(handle)}`);
      if (!res.ok) throw new Error("Failed to fetch GitHub profile");
      const data = await res.json();
      setName(data.name || data.login || handle);
      setUsername(data.login || handle);
      if (data.email) setEmail(data.email);
      if (data.bio) setBio(data.bio);
      if (data.avatar_url) setAvatarUrl(data.avatar_url);
      if (typeof data.public_repos === "number") setPublicRepoCount(data.public_repos);
      setSyncMsg(`Synced public profile for @${data.login || handle}`);
    } catch {
      setSyncError("Could not sync from GitHub right now.");
    } finally {
      setSyncing(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const updated: UserProfile = {
      ...user,
      name: name.trim() || user.name,
      username: username.trim().toLowerCase() || user.username,
      email: email.trim() || user.email,
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim() || user.avatarUrl,
    };
    onUpdateUser(updated);
    onChangeRole(targetRole);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 200);
  };

  const totalSkills = Math.max(1, summary.total);
  const readiness = Math.round(((summary.demonstrated + summary.partial * 0.5) / totalSkills) * 100);
  const hasJwt = Boolean(localStorage.getItem("commitcheck-jwt"));

  return (
    <div className="space-y-5">
      {/* Top Profile Banner */}
      <Panel className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <UserAvatar user={{ ...user, name, avatarUrl }} className="size-16 ring-2 ring-[#6366F1]/30" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-bold text-slate-950 dark:text-[#F8FAFC]">{name || user.name}</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#6366F1] dark:text-[#818CF8]">
                  {user.provider === "github" && <GitHubIcon size={12} />}
                  {user.provider === "google" && <GoogleIcon size={12} />}
                  {user.provider === "email" && <Mail size={12} />}
                  {user.provider} account
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#94A3B8]">
                @{username || user.username} · {email || user.email}
              </p>
              {bio && <p className="mt-1.5 text-xs text-slate-600 dark:text-[#94A3B8] line-clamp-2">{bio}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {username && (
              <a
                href={`https://github.com/${encodeURIComponent(username)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#18181D] dark:text-[#F8FAFC] dark:hover:bg-[#27272A]"
              >
                <GitHubIcon size={14} /> GitHub Profile <ExternalLink size={12} />
              </a>
            )}
            <Button variant="primary" size="sm" onClick={onRunAudit}>
              <Sparkles size={14} /> Run Audit
            </Button>
          </div>
        </div>
      </Panel>

      {/* Portfolio & Career KPIs */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Panel hoverable className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">Career Readiness</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-950 dark:text-[#F8FAFC]">{readiness}%</p>
          <p className="mt-1 text-[11px] text-[#38BDF8]">{targetRole}</p>
        </Panel>
        <Panel hoverable className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">Skills Demonstrated</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-600 dark:text-[#34D399]">
            {summary.demonstrated}/{summary.total}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#64748B]">{summary.partial} partial matches</p>
        </Panel>
        <Panel hoverable className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">Public Repositories</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-950 dark:text-[#F8FAFC]">
            {publicRepoCount ?? repos.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#64748B]">Owned by @{username}</p>
        </Panel>
        <Panel hoverable className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">Authorship Guard</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-950 dark:text-[#F8FAFC]">
            {authorship ? `${authorship.verified_repos}/${authorship.audited_repos}` : "Active"}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 dark:text-[#34D399]">150-commit filter enforced</p>
        </Panel>
      </div>

      {/* Main Grid: Edit Profile Form + Connected Security & Exports */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Profile & Career Preferences Form */}
        <Panel className="p-6 lg:col-span-7">
          <div className="flex flex-col gap-2 border-b border-slate-200/80 pb-4 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#6366F1]/12 text-[#6366F1] dark:text-[#818CF8]">
                <UserIcon size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">
                  Identity &amp; Career Preferences
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Update your developer profile and default target role.
                </p>
              </div>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={handleSyncGitHub} disabled={syncing}>
              {syncing ? <LoaderCircle size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              Sync from GitHub
            </Button>
          </div>

          {syncMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-[#34D399]">
              <CheckCircle2 size={14} /> {syncMsg}
            </div>
          )}
          {syncError && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-[#FB7185]">
              <AlertCircle size={14} /> {syncError}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">
                  GitHub Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">
                  Default Target Role
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                >
                  {TARGET_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">Avatar URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://github.com/username.png"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">Bio / Headline</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Full Stack Engineer focused on TypeScript, APIs, and distributed systems"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? (
                  <>
                    <LoaderCircle size={14} className="animate-spin" /> Saving…
                  </>
                ) : saved ? (
                  <>
                    <Check size={14} /> Saved Changes
                  </>
                ) : (
                  "Save Profile"
                )}
              </Button>
            </div>
          </form>
        </Panel>

        {/* Connected Security & Report Exports */}
        <div className="space-y-5 lg:col-span-5">
          <Panel className="p-6">
            <div className="flex items-center gap-2.5 border-b border-slate-200/80 pb-4 dark:border-[#27272A]">
              <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-[#34D399]">
                <ShieldCheck size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">Session &amp; Connected Auth</h3>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Current authentication and token status</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-[#27272A] dark:bg-[#000000]">
                <span className="text-slate-600 dark:text-[#94A3B8]">Provider</span>
                <span className="font-semibold capitalize text-slate-900 dark:text-[#F8FAFC]">{user.provider}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-[#27272A] dark:bg-[#000000]">
                <span className="text-slate-600 dark:text-[#94A3B8]">JWT Session</span>
                <span className="font-semibold text-emerald-600 dark:text-[#34D399]">
                  {hasJwt ? "Verified (HS256)" : "Session Active"}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="danger" size="sm" onClick={onSignOut}>
                <LogOut size={14} /> Sign Out
              </Button>
            </div>
          </Panel>

          <Panel className="p-6">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">Portfolio Exports</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
              Download your latest evidence-backed career assessment for @{username}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button variant="secondary" size="sm" onClick={onDownloadPdf}>
                <Download size={14} /> Download PDF Report
              </Button>
              <a
                href={`/report?github_username=${encodeURIComponent(username)}&format=json`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#18181D] dark:text-[#F8FAFC] dark:hover:bg-[#27272A]"
              >
                <FileJson size={14} /> Raw JSON
              </a>
            </div>
          </Panel>
        </div>
      </div>

      {/* Live Public Repositories Snapshot */}
      <Panel className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200/80 p-5 dark:border-[#27272A]">
          <div>
            <h3 className="text-sm font-semibold text-slate-950 dark:text-[#F8FAFC]">
              Connected GitHub Repositories
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
              Public repositories scanned for @{username}
            </p>
          </div>
          {loadingRepos && <LoaderCircle size={15} className="animate-spin text-[#38BDF8]" />}
        </div>

        {repos.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-[#64748B]">
            {loadingRepos ? "Loading repositories from GitHub…" : `No public repositories found for @${username}.`}
          </div>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.slice(0, 6).map((r) => (
              <div
                key={r.name}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-[#27272A] dark:bg-[#000000]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      <GitBranch size={13} className="shrink-0 text-[#818CF8]" />
                      <span className="truncate">{r.name}</span>
                    </span>
                    {r.fork && (
                      <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-[#FBBF24]">
                        Fork
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-slate-500 dark:text-[#94A3B8]">
                    {r.description || "No description provided."}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#64748B]">
                  <span>{r.language}</span>
                  <span className="inline-flex items-center gap-1">
                    <Star size={11} /> {r.stars}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
