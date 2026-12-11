import {
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  FileCode2,
  GitBranch,
  History,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Radio,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { pageMeta, type DialogKind, type Page, type UserProfile } from "../types";
import { Button, SkillTraceLogo, UserAvatar } from "./ui";

const navItems: Array<{ label: Page; icon: LucideIcon }> = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Analyze Repository", icon: GitBranch },
  { label: "Job Requirements", icon: BriefcaseBusiness },
  { label: "Skill Gaps", icon: BarChart3 },
  { label: "Repository Evidence", icon: FileCode2 },
  { label: "Webhook Events", icon: Radio },
  { label: "Analysis History", icon: History },
  { label: "Profile", icon: User },
];

export function Sidebar({
  activePage,
  setActivePage,
  open,
  onClose,
  accountOpen,
  setAccountOpen,
  setDialog,
  user,
}: {
  activePage: Page;
  setActivePage: (page: Page) => void;
  open: boolean;
  onClose: () => void;
  accountOpen: boolean;
  setAccountOpen: (open: boolean | ((v: boolean) => boolean)) => void;
  setDialog: (dialog: DialogKind) => void;
  user: UserProfile;
}) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out dark:border-[#27272A] dark:bg-[#050507] lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 dark:border-[#27272A]">
          <div className="flex items-center gap-2.5">
            <SkillTraceLogo size={32} />
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC]">Skill Trace</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-[#64748B]">
                Career Intelligence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-[#94A3B8] dark:hover:bg-[#18181D] lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          {navItems.map(({ label, icon: Icon }) => {
            const active = activePage === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setActivePage(label);
                  onClose();
                }}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-all duration-150 ${
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-[#18181D] dark:text-[#F8FAFC]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:bg-[#111114] dark:hover:text-[#F8FAFC]"
                }`}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-[#6366F1] to-[#22D3EE]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  size={17}
                  className={`shrink-0 transition-colors ${
                    active ? "text-[#6366F1] dark:text-[#38BDF8]" : "text-slate-400 group-hover:text-slate-600 dark:text-[#64748B] dark:group-hover:text-[#94A3B8]"
                  }`}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Account Menu */}
        <div className="relative border-t border-slate-200/80 p-3 dark:border-[#27272A]">
          {accountOpen && (
            <div className="mb-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-[#27272A] dark:bg-[#111114] st-animate-page">
              <button
                type="button"
                onClick={() => {
                  setActivePage("Profile");
                  setAccountOpen(false);
                  onClose();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-[#F8FAFC] dark:hover:bg-[#18181D]"
              >
                <User size={14} className="text-[#38BDF8]" /> Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setDialog("settings");
                  setAccountOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-[#F8FAFC] dark:hover:bg-[#18181D]"
              >
                <Settings size={14} className="text-[#818CF8]" /> Settings &amp; Preferences
              </button>
              <button
                type="button"
                onClick={() => {
                  setDialog("help");
                  setAccountOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-[#F8FAFC] dark:hover:bg-[#18181D]"
              >
                <Sparkles size={14} className="text-[#34D399]" /> Documentation &amp; Help
              </button>
              <div className="my-1 h-px bg-slate-200 dark:bg-[#27272A]" />
              <button
                type="button"
                onClick={() => {
                  setDialog("signout");
                  setAccountOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-[#FB7185] dark:hover:bg-rose-500/10"
              >
                Sign out
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccountOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-transparent p-2 text-left transition hover:border-slate-200 hover:bg-slate-50 dark:hover:border-[#27272A] dark:hover:bg-[#111114]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <UserAvatar user={user} className="size-8" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500 dark:text-[#64748B]">@{user.username}</p>
              </div>
            </div>
            <ChevronDown
              size={14}
              className={`shrink-0 text-slate-400 transition-transform ${accountOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </aside>
    </>
  );
}

export function Header({
  activePage,
  onMenu,
  onNewAnalysis,
  theme,
  onToggleTheme,
}: {
  activePage: Page;
  onMenu: () => void;
  onNewAnalysis: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  const meta = pageMeta[activePage];
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-slate-200/80 pb-5 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open navigation menu"
          className="mt-0.5 flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F8FAFC] lg:hidden"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-[#F8FAFC] sm:text-2xl">
            {meta.title}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8] sm:text-sm">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#111114] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <Button variant="primary" onClick={onNewAnalysis}>
          <Plus size={15} /> New Analysis
        </Button>
      </div>
    </header>
  );
}
