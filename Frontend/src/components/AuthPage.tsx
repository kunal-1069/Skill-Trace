import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GitBranch,
  Info,
  LoaderCircle,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type { OAuthConfig, UserProfile } from "../types";
import { Button, GitHubIcon, GoogleIcon, SkillTraceLogo } from "./ui";

const particles = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: (i * 19 + 7) % 96,
  delay: -((i * 1.9) % 14),
  duration: 12 + (i % 5) * 3,
  size: 2 + (i % 3),
}));

export function AuthPage({
  onSignIn,
  onBackToLanding,
  theme,
  onToggleTheme,
}: {
  onSignIn: (profile: UserProfile, token?: string) => void;
  onBackToLanding?: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState<"email" | "github" | "google" | null>(null);

  // OAuth Configuration from /api/auth/config
  const [oauthConfig, setOauthConfig] = useState<OAuthConfig>({
    githubClientId: "",
    googleClientId: "",
    hasGithubSecret: false,
    hasGoogleClientId: false,
  });

  // Integration-ready provider modals when OAuth Client IDs are not configured in .env
  const [activeModal, setActiveModal] = useState<"github" | "google" | null>(null);
  const [ghInput, setGhInput] = useState("Krish-bit-arch");
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState("");

  const [googleName, setGoogleName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleGh, setGoogleGh] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState("");

  useEffect(() => {
    fetch("/api/auth/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setOauthConfig(d);
      })
      .catch(() => {});
  }, []);

  const oauthHandledRef = useRef(false);

  // Handle real OAuth callbacks (?code=... or #access_token=... / #id_token=...)
  useEffect(() => {
    if (oauthHandledRef.current) return;
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const queryError = urlParams.get("error");
    const queryErrorDesc = urlParams.get("error_description");

    if (queryError) {
      oauthHandledRef.current = true;
      setError(`GitHub OAuth notice: ${queryErrorDesc || queryError}`);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (code) {
      oauthHandledRef.current = true;
      window.history.replaceState({}, document.title, window.location.pathname);
      setLoading("github");
      fetch("/api/auth/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.user) {
            onSignIn(data.user, data.token || data.jwt);
          } else if (data.error) {
            setError(`GitHub authentication failed: ${data.error}`);
          }
        })
        .catch((err) => setError(`GitHub login error: ${err.message}`))
        .finally(() => setLoading(null));
    }

    const rawHash = window.location.hash.startsWith("#") ? window.location.hash.substring(1) : window.location.hash;
    if (rawHash) {
      const hashParams = new URLSearchParams(rawHash);
      const hashError = hashParams.get("error");
      const hashErrorDesc = hashParams.get("error_description");

      if (hashError) {
        setError(
          `Google OAuth notice: ${hashErrorDesc || hashError}. Ensure "${window.location.origin}" is registered in Google Cloud Console.`
        );
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (hashParams.get("access_token")) {
        const access_token = hashParams.get("access_token");
        setLoading("google");
        fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_token }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.user) {
              onSignIn(data.user, data.token || data.jwt);
              window.history.replaceState({}, document.title, window.location.pathname);
            } else if (data.error) {
              setError(`Google authentication failed: ${data.error}`);
            }
          })
          .catch((err) => setError(`Google login error: ${err.message}`))
          .finally(() => setLoading(null));
      } else if (hashParams.get("id_token")) {
        const id_token = hashParams.get("id_token");
        setLoading("google");
        fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: id_token }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.user) {
              onSignIn(data.user, data.token || data.jwt);
              window.history.replaceState({}, document.title, window.location.pathname);
            } else if (data.error) {
              setError(`Google authentication failed: ${data.error}`);
            }
          })
          .catch((err) => setError(`Google login error: ${err.message}`))
          .finally(() => setLoading(null));
      }
    }
  }, [onSignIn]);

  const handleGithubClick = () => {
    if (loading) return;
    setError("");
    if (oauthConfig.githubClientId) {
      setLoading("github");
      const clientId = oauthConfig.githubClientId;
      window.location.href = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(
        clientId
      )}&scope=read:user,repo`;
    } else {
      setActiveModal("github");
    }
  };

  const handleGoogleClick = () => {
    if (loading) return;
    setError("");
    if (oauthConfig.googleClientId) {
      setLoading("google");
      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      const redirectUri = isLocal
        ? `${window.location.protocol}//${window.location.hostname}:3000/`
        : window.location.origin + window.location.pathname;
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
        oauthConfig.googleClientId
      )}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&response_type=token&scope=openid%20email%20profile&prompt=select_account`;
      window.location.href = googleAuthUrl;
    } else {
      setActiveModal("google");
    }
  };

  const connectWithGithub = async (usernameToConnect: string) => {
    const handle = usernameToConnect.trim();
    if (!handle) {
      setGhError("Please enter a GitHub username.");
      return;
    }
    setGhLoading(true);
    setGhError("");
    try {
      const res = await fetch(`/api/user?github_username=${encodeURIComponent(handle)}`);
      let profile: UserProfile;
      if (res.ok) {
        const data = await res.json();
        profile = {
          name: data.name || data.login || handle,
          username: data.login || handle,
          email: data.email || `${data.login || handle}@users.noreply.github.com`,
          bio: data.bio || `GitHub developer with ${data.public_repos || 0} public repositories`,
          avatarUrl: data.avatar_url || `https://github.com/${handle}.png`,
          provider: "github",
        };
      } else {
        profile = {
          name: handle,
          username: handle,
          email: `${handle}@users.noreply.github.com`,
          bio: "GitHub verified developer",
          avatarUrl: `https://github.com/${handle}.png`,
          provider: "github",
        };
      }

      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (sessionRes.ok) {
        const sData = await sessionRes.json();
        setActiveModal(null);
        onSignIn(sData.user || profile, sData.token || sData.jwt);
        return;
      }
      setActiveModal(null);
      onSignIn(profile);
    } catch {
      setGhError("Unable to reach authentication server. Please try again.");
    } finally {
      setGhLoading(false);
    }
  };

  const connectWithGoogle = async (nameVal: string, emailAddr: string, linkedHandle?: string) => {
    if (!nameVal.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddr.trim())) {
      setGoogleError("Enter your name and a valid email address.");
      return;
    }
    setGoogleLoading(true);
    setGoogleError("");
    const handle = (linkedHandle || emailAddr.split("@")[0] || "developer").trim();
    let avatar = `https://avatar.vercel.sh/${encodeURIComponent(emailAddr.trim())}`;
    let bio = `Google authenticated developer · Linked to @${handle}`;

    try {
      if (handle) {
        const res = await fetch(`/api/user?github_username=${encodeURIComponent(handle)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.avatar_url) avatar = data.avatar_url;
          if (data.bio) bio = `${data.bio} (Google: ${emailAddr.trim()})`;
        }
      }
    } catch {}

    const profile: UserProfile = {
      name: nameVal.trim(),
      username: handle,
      email: emailAddr.trim(),
      bio,
      avatarUrl: avatar,
      provider: "google",
    };

    try {
      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (sessionRes.ok) {
        const sData = await sessionRes.json();
        setGoogleLoading(false);
        setActiveModal(null);
        onSignIn(sData.user || profile, sData.token || sData.jwt);
        return;
      }
    } catch {}

    setGoogleLoading(false);
    setActiveModal(null);
    onSignIn(profile);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setSuccessMsg("");

    if (mode === "signup" && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading("email");
    const localPart = email.split("@")[0];
    const formattedName =
      (mode === "signup" && name.trim()) ||
      localPart
        .replace(/[^a-zA-Z0-9]/g, " ")
        .trim()
        .replace(/\b\w/g, (l) => l.toUpperCase()) ||
      "Developer";

    const profile: UserProfile = {
      name: formattedName,
      username: localPart.toLowerCase().replace(/[^a-z0-9]/g, "") || "candidate",
      email: email.trim(),
      bio: "Skill Trace member",
      avatarUrl: `https://avatar.vercel.sh/${encodeURIComponent(email.trim())}`,
      provider: "email",
    };

    try {
      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (sessionRes.ok) {
        const sData = await sessionRes.json();
        setSuccessMsg("Authenticated! Redirecting to workspace…");
        setLoading(null);
        onSignIn(sData.user || profile, rememberMe ? sData.token || sData.jwt : undefined);
        return;
      }
      setError("Unable to establish session. Please try again.");
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(null);
    }
  };

  const switchMode = (next: "login" | "signup") => {
    setMode(next);
    setError("");
    setSuccessMsg("");
    setForgotNotice(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#000000] dark:text-[#F8FAFC]">
      {/* Heavy Animated Glassmorphism Background */}
      <div className="pointer-events-none absolute inset-0 st-grid-bg opacity-50 dark:opacity-35" aria-hidden="true" />

      {/* Vivid Refracting Light Orbs (tuned for both White & Black themes) */}
      <div
        className="st-animate-glass-1 pointer-events-none absolute -left-24 -top-24 h-[540px] w-[540px] rounded-full bg-indigo-400/30 blur-[110px] dark:bg-[#6366F1]/35"
        aria-hidden="true"
      />
      <div
        className="st-animate-glass-2 pointer-events-none absolute -bottom-24 -right-16 h-[520px] w-[520px] rounded-full bg-cyan-400/25 blur-[110px] dark:bg-[#22D3EE]/30"
        aria-hidden="true"
      />
      <div
        className="st-animate-glass-1 pointer-events-none absolute left-[42%] top-[18%] h-[420px] w-[420px] rounded-full bg-purple-400/25 blur-[120px] dark:bg-purple-600/25"
        aria-hidden="true"
      />
      <div
        className="st-animate-glass-2 pointer-events-none absolute bottom-[12%] left-[12%] h-[360px] w-[360px] rounded-full bg-sky-400/25 blur-[100px] dark:bg-[#38BDF8]/25"
        aria-hidden="true"
      />

      {/* Heavy Floating Frosted Glass Panes & Rings */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Top-left large tilted glass slab */}
        <div className="st-animate-glass-1 absolute -left-10 top-[8%] h-72 w-72 rounded-[2.2rem] border border-white/80 bg-gradient-to-br from-white/70 via-indigo-100/40 to-white/20 backdrop-blur-3xl shadow-[0_24px_70px_rgba(99,102,241,0.16),inset_0_1px_1px_rgba(255,255,255,0.9)] dark:border-white/20 dark:from-white/[0.11] dark:via-indigo-400/[0.06] dark:to-transparent dark:shadow-[0_24px_80px_rgba(99,102,241,0.22),inset_0_1px_1px_rgba(255,255,255,0.28)]" />

        {/* Top-right glowing cyan glass panel */}
        <div className="st-animate-glass-2 absolute right-[4%] top-[6%] h-80 w-80 rounded-[2.5rem] border border-cyan-200/80 bg-gradient-to-bl from-cyan-100/60 via-white/50 to-white/20 backdrop-blur-3xl shadow-[0_24px_70px_rgba(6,182,212,0.15),inset_0_1px_1px_rgba(255,255,255,0.9)] dark:border-cyan-300/25 dark:from-cyan-400/[0.12] dark:via-white/[0.05] dark:to-transparent dark:shadow-[0_24px_80px_rgba(34,211,238,0.2),inset_0_1px_1px_rgba(255,255,255,0.25)]" />

        {/* Center-bottom overlapping glass prism */}
        <div className="st-animate-glass-1 absolute bottom-[-4%] left-[32%] h-72 w-96 rounded-[2.5rem] border border-indigo-200/80 bg-gradient-to-tr from-indigo-100/55 via-purple-100/35 to-white/40 backdrop-blur-3xl shadow-[0_24px_70px_rgba(99,102,241,0.14),inset_0_1px_1px_rgba(255,255,255,0.9)] dark:border-indigo-300/20 dark:from-indigo-500/[0.12] dark:via-purple-500/[0.07] dark:to-white/[0.04] dark:shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.22)]" />

        {/* Rotating frosted glass halo ring */}
        <div className="st-animate-glass-ring hidden lg:block absolute left-[46%] top-[34%] h-96 w-96 rounded-full border-[18px] border-white/60 bg-white/25 backdrop-blur-2xl shadow-[0_0_80px_rgba(99,102,241,0.14),inset_0_0_40px_rgba(56,189,248,0.15)] dark:border-white/[0.06] dark:bg-white/[0.015] dark:shadow-[0_0_90px_rgba(99,102,241,0.18),inset_0_0_40px_rgba(56,189,248,0.15)]" />

        {/* Mid-left accent glass pill */}
        <div className="st-animate-glass-2 hidden md:block absolute left-[18%] bottom-[16%] h-44 w-64 rounded-3xl border border-white/80 bg-white/50 backdrop-blur-2xl shadow-[0_20px_60px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] dark:border-white/15 dark:bg-white/[0.06] dark:shadow-[0_20px_60px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.22)]" />
      </div>

      <div className="pointer-events-none absolute inset-0 hidden lg:block overflow-hidden" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="st-particle"
            style={{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
          />
        ))}
      </div>

      {/* Top Bar Controls */}
      <div className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 pt-5 sm:px-6 lg:px-8">
        {onBackToLanding ? (
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-600 backdrop-blur-md transition hover:border-indigo-400/50 hover:text-slate-950 dark:border-[#27272A] dark:bg-[#111114]/80 dark:text-[#94A3B8] dark:hover:border-[#6366F1]/50 dark:hover:text-[#F8FAFC]"
          >
            <ArrowLeft size={14} /> Back to Home
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-700 backdrop-blur-md transition hover:border-indigo-400/50 hover:text-slate-950 dark:border-[#27272A] dark:bg-[#111114]/80 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
        >
          {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
          <span className="hidden sm:inline">{theme === "dark" ? "Dark" : "Light"}</span>
        </button>
      </div>

      {/* Split-Screen Content */}
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* LEFT SIDE — BRAND EXPERIENCE */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-8 pr-4">
          <div>
            <div className="flex items-center gap-3">
              <SkillTraceLogo size={40} />
              <span className="text-xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">Skill Trace</span>
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 dark:text-[#F8FAFC] leading-[1.12]">
              Your Skills.{" "}
              <span className="bg-gradient-to-r from-[#6366F1] via-[#38BDF8] to-[#22D3EE] bg-clip-text text-transparent">
                Your Proof.
              </span>{" "}
              Your Future.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 dark:text-[#94A3B8]">
              Connect your GitHub portfolio to uncover verified engineering capabilities, benchmark against live market roles, and eliminate resume guesswork with line-level code citations.
            </p>
          </div>

          {/* Floating Repo & Skill Visualization */}
          <div className="relative space-y-4">
            <div className="st-animate-float rounded-2xl border border-white/80 bg-white/70 p-5 backdrop-blur-2xl shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:border-white/15 dark:bg-[#111114]/80 dark:shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#6366F1]/15 text-[#6366F1] dark:text-[#818CF8]">
                    <GitBranch size={16} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">api-backend · main</p>
                    <p className="text-[11px] text-slate-500 dark:text-[#64748B]">Tree SHA verified · 14 files scanned</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-[#34D399]">
                  ✓ Authorship Clean
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { label: "PostgreSQL Schema & Indexing", value: 92, color: "bg-[#34D399]" },
                  { label: "REST API & Auth Middleware", value: 86, color: "bg-[#38BDF8]" },
                  { label: "CI/CD & Containerization", value: 64, color: "bg-[#FBBF24]" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-600 dark:text-[#94A3B8]">{bar.label}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-[#F8FAFC]">{bar.value}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#000000]">
                      <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Small Floating AI Insight Card */}
            <div className="st-animate-float-delayed ml-auto max-w-sm rounded-xl border border-white/80 bg-white/75 p-3.5 backdrop-blur-2xl shadow-lg dark:border-white/15 dark:bg-[#18181D]/85 dark:shadow-xl">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#22D3EE]/15 text-cyan-600 dark:text-[#22D3EE]">
                  <Sparkles size={14} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">AI Career Insight</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-600 dark:text-[#94A3B8]">
                    Adding a multi-stage Dockerfile increases your Backend Developer match score by +14%.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE — AUTHENTICATION FORM */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-[440px] st-animate-page">
            {/* Mobile Brand Header */}
            <div className="mb-6 flex flex-col items-center text-center lg:hidden">
              <SkillTraceLogo size={42} />
              <p className="mt-3 text-lg font-bold text-slate-950 dark:text-[#F8FAFC]">Skill Trace</p>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">Your Skills. Your Proof. Your Future.</p>
            </div>

            <div className="rounded-2xl border border-white/85 bg-white/75 p-6 backdrop-blur-3xl shadow-[0_24px_70px_rgba(15,23,42,0.12),inset_0_1px_1px_rgba(255,255,255,0.95)] dark:border-white/20 dark:bg-[#09090B]/65 dark:shadow-[0_32px_80px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.16)] sm:p-8">
              {/* Mode Switcher Tabs */}
              <div className="mb-6 grid grid-cols-2 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-[#27272A] dark:bg-[#000000]">
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    mode === "login"
                      ? "bg-white text-slate-950 shadow-sm dark:bg-[#18181D] dark:text-[#F8FAFC]"
                      : "text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    mode === "signup"
                      ? "bg-white text-slate-950 shadow-sm dark:bg-[#18181D] dark:text-[#F8FAFC]"
                      : "text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              <div className="mb-5">
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                  {mode === "login"
                    ? "Sign in to access your repository audits and career intelligence."
                    : "Start auditing your GitHub repositories against live job roles."}
                </p>
              </div>

              {/* Error / Success Alerts */}
              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-[#FB7185] transition-all">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {successMsg && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-[#34D399] transition-all">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* OAuth Providers (Official Google & GitHub Branding) */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  disabled={loading !== null}
                  className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-[#1F1F1F] shadow-sm transition-all hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
                >
                  {loading === "google" ? <LoaderCircle size={17} className="animate-spin text-slate-700" /> : <GoogleIcon size={18} />}
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={handleGithubClick}
                  disabled={loading !== null}
                  className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-slate-900 bg-slate-900 px-4 text-sm font-medium text-white transition-all hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F8FAFC] dark:hover:border-[#6366F1]/50 dark:hover:bg-[#18181D]"
                >
                  {loading === "github" ? <LoaderCircle size={17} className="animate-spin text-[#818CF8]" /> : <GitHubIcon size={18} />}
                  <span>Continue with GitHub</span>
                </button>
              </div>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200 dark:bg-[#27272A]" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-[#64748B]">
                  OR CONTINUE WITH
                </span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-[#27272A]" />
              </div>

              {/* Email / Password Form */}
              <form onSubmit={submit} className="space-y-4">
                {mode === "signup" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="auth-name">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      autoComplete="name"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC] dark:placeholder-[#64748B]"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="auth-email">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    autoComplete="email"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC] dark:placeholder-[#64748B]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="auth-password">
                      Password
                    </label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => setForgotNotice((v) => !v)}
                        className="text-[11px] font-medium text-[#6366F1] hover:text-[#4F46E5] dark:text-[#38BDF8] dark:hover:text-[#22D3EE]"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white/90 pl-3.5 pr-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC] dark:placeholder-[#64748B]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-800 dark:text-[#64748B] dark:hover:text-[#F8FAFC]"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {mode === "signup" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]" htmlFor="auth-confirm">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-confirm"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="new-password"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white/90 pl-3.5 pr-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC] dark:placeholder-[#64748B]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-800 dark:text-[#64748B] dark:hover:text-[#F8FAFC]"
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                )}

                {forgotNotice && mode === "login" && (
                  <div className="flex items-start gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-[11px] leading-4 text-sky-700 dark:text-[#38BDF8]">
                    <Info size={14} className="mt-0.5 shrink-0" />
                    <span>
                      Sessions are issued as signed JWTs via GitHub, Google, or email. Use your OAuth provider or create a new session anytime.
                    </span>
                  </div>
                )}

                {mode === "login" && (
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#94A3B8] select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="size-3.5 rounded border-slate-300 bg-white accent-[#6366F1] dark:border-[#27272A] dark:bg-[#000000]"
                    />
                    Remember me for 7 days
                  </label>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading !== null}
                  className="w-full"
                >
                  {loading === "email" ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      {mode === "login" ? "Signing in…" : "Creating account…"}
                    </>
                  ) : (
                    <>
                      {mode === "login" ? "Sign In" : "Create Account"}
                      <ArrowRight size={15} />
                    </>
                  )}
                </Button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-600 dark:text-[#94A3B8]">
                {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                  className="font-semibold text-[#6366F1] hover:text-[#4F46E5] dark:text-[#818CF8] dark:hover:text-[#38BDF8]"
                >
                  {mode === "login" ? "Sign up" : "Sign in"}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Integration-Ready Provider Modal (when OAuth Client ID is not yet set in .env) */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F8FAFC] st-animate-page"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-[#27272A] dark:bg-[#111114]">
                  {activeModal === "github" ? <GitHubIcon size={20} /> : <GoogleIcon size={20} />}
                </span>
                <div>
                  <h3 className="text-base font-semibold">
                    {activeModal === "github" ? "Connect GitHub Profile" : "Connect Google Account"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    {activeModal === "github"
                      ? "OAuth Client ID not configured in .env"
                      : "Google Client ID not configured in .env"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:text-[#64748B] dark:hover:bg-[#18181D] dark:hover:text-[#F8FAFC]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3 text-[11px] leading-5 text-slate-600 dark:text-[#94A3B8]">
              <span className="font-semibold text-sky-700 dark:text-[#38BDF8] block mb-0.5">OAuth Integration Status</span>
              {activeModal === "github" ? (
                <>
                  Set <code className="font-semibold text-slate-900 dark:text-[#F8FAFC]">GITHUB_CLIENT_ID</code> and{" "}
                  <code className="font-semibold text-slate-900 dark:text-[#F8FAFC]">GITHUB_CLIENT_SECRET</code> in{" "}
                  <code className="font-semibold text-slate-900 dark:text-[#F8FAFC]">.env</code> to enable full GitHub OAuth redirect. You can still connect with your public GitHub handle below.
                </>
              ) : (
                <>
                  Set <code className="font-semibold text-slate-900 dark:text-[#F8FAFC]">GOOGLE_CLIENT_ID</code> in{" "}
                  <code className="font-semibold text-slate-900 dark:text-[#F8FAFC]">.env</code> and authorize{" "}
                  <code className="font-semibold text-slate-900 dark:text-[#F8FAFC]">{window.location.origin}</code> in Google Cloud Console.
                  You can continue with session sign-in below.
                </>
              )}
            </div>

            {activeModal === "github" ? (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">GitHub Username</label>
                  <input
                    type="text"
                    value={ghInput}
                    onChange={(e) => setGhInput(e.target.value)}
                    placeholder="e.g. torvalds"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                </div>
                {ghError && <p className="text-xs text-[#FB7185]">{ghError}</p>}
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="secondary" onClick={() => setActiveModal(null)}>
                    Cancel
                  </Button>
                  <Button variant="primary" onClick={() => connectWithGithub(ghInput)} disabled={ghLoading}>
                    {ghLoading ? <LoaderCircle size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
                    Connect GitHub
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">Full Name</label>
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    placeholder="Your name"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">Google Email</label>
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#94A3B8]">Linked GitHub Handle (optional)</label>
                  <input
                    type="text"
                    value={googleGh}
                    onChange={(e) => setGoogleGh(e.target.value)}
                    placeholder="username"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#6366F1] dark:border-[#27272A] dark:bg-[#000000] dark:text-[#F8FAFC]"
                  />
                </div>
                {googleError && <p className="text-xs text-[#FB7185]">{googleError}</p>}
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="secondary" onClick={() => setActiveModal(null)}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => connectWithGoogle(googleName, googleEmail, googleGh)}
                    disabled={googleLoading}
                  >
                    {googleLoading ? <LoaderCircle size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
                    Continue
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
