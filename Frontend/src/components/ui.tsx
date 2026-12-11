import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Check, Circle, AlertCircle } from "lucide-react";
import { getInitials, type RequirementStatus, type UserProfile } from "../types";

export function SkillTraceLogo({ size = 32 }: { size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#22D3EE] text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/20"
    >
      <svg
        width={Math.round(size * 0.56)}
        height={Math.round(size * 0.56)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
      </svg>
    </span>
  );
}

export function UserAvatar({ user, className = "size-9" }: { user: UserProfile; className?: string }) {
  const [err, setErr] = useState(false);

  useEffect(() => {
    setErr(false);
  }, [user.avatarUrl]);

  if (user.avatarUrl && !err) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        referrerPolicy="no-referrer"
        onError={() => setErr(true)}
        className={`${className} shrink-0 rounded-full object-cover border border-slate-200 dark:border-[#27272A]`}
      />
    );
  }
  return (
    <span
      className={`flex ${className} shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-xs font-semibold text-white`}
    >
      {getInitials(user.name)}
    </span>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}) {
  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-9 px-4 text-sm rounded-lg gap-2",
    lg: "h-11 px-5 text-sm rounded-xl gap-2",
  }[size];

  const variants = {
    primary:
      "bg-[#6366F1] text-white hover:bg-[#818CF8] shadow-sm shadow-indigo-500/20 border border-indigo-400/20",
    secondary:
      "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-[#27272A] dark:bg-[#18181D]/80 dark:text-[#F8FAFC] dark:hover:bg-[#18181D] dark:hover:border-[#3B4E73]",
    ghost:
      "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:bg-[#18181D]/60 dark:hover:text-[#F8FAFC]",
    danger:
      "bg-rose-500/10 text-rose-600 border border-rose-500/20 hover:bg-rose-500/20 dark:text-[#FB7185]",
  }[variant];

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 ${sizes} ${variants} ${className}`}
    >
      {children}
    </button>
  );
}

export function Panel({
  children,
  className = "",
  hoverable = false,
}: {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-[#27272A] dark:bg-[#111114]/90 dark:shadow-[0_8px_30px_rgba(0,0,0,0.22)] ${
        hoverable
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/40 dark:hover:border-[#6366F1]/50"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusPill({ status }: { status: RequirementStatus }) {
  const styles =
    status === "Demonstrated"
      ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-[#34D399]"
      : status === "Partial"
        ? "bg-amber-500/10 text-amber-700 border-amber-500/25 dark:text-[#FBBF24]"
        : "bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-[#FB7185]";

  const Icon = status === "Demonstrated" ? Check : status === "Partial" ? Circle : AlertCircle;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles}`}
    >
      <Icon size={11} />
      {status}
    </span>
  );
}

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`st-reveal ${visible ? "st-revealed" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.649.5.5 5.649.5 12c0 5.084 3.292 9.387 7.865 10.91.575.106.785-.25.785-.556 0-.274-.01-1-.015-1.963-3.199.695-3.874-1.542-3.874-1.542-.523-1.328-1.277-1.682-1.277-1.682-1.044-.714.079-.7.079-.7 1.154.081 1.762 1.185 1.762 1.185 1.026 1.758 2.692 1.25 3.348.956.104-.743.402-1.25.731-1.538-2.553-.29-5.238-1.276-5.238-5.682 0-1.255.448-2.281 1.184-3.085-.119-.291-.513-1.462.112-3.048 0 0 .966-.309 3.164 1.178a10.97 10.97 0 0 1 2.88-.387c.977.004 1.962.132 2.88.387 2.196-1.487 3.16-1.178 3.16-1.178.627 1.586.233 2.757.114 3.048.738.804 1.183 1.83 1.183 3.085 0 4.417-2.689 5.388-5.251 5.673.413.356.781 1.059.781 2.134 0 1.541-.014 2.784-.014 3.162 0 .309.208.668.792.555C20.211 21.383 23.5 17.081 23.5 12 23.5 5.649 18.351.5 12 .5Z" />
    </svg>
  );
}
