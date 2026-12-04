import { memo, useEffect } from "react";
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  FileText,
  FolderGit2,
  Gamepad2,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Settings,
  Target,
  X,
} from "lucide-react";
import type { ModuleId, StudentProfile } from "../types/career";
import { MiniIsoCubeMark } from "./ArchAccents";

interface SidebarProps {
  activeModule: ModuleId;
  onSelect: (id: ModuleId) => void;
  profile: StudentProfile;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const MODULE_ITEMS: Array<{
  id: ModuleId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "learning", label: "My Learning Path", icon: BookOpen },
  { id: "arena", label: "Coding Arena", icon: Code2 },
  { id: "projects", label: "Project Lab", icon: FolderGit2 },
  { id: "agent", label: "AI Career Coach", icon: MessageSquare },
  { id: "explorer", label: "Career Explorer", icon: Compass },
  { id: "assessment", label: "Skill Assessment", icon: Target },
  { id: "games", label: "Tech Games", icon: Gamepad2 },
  { id: "resume", label: "Resume Studio", icon: FileText },
  { id: "interviews", label: "Interview Preparation", icon: Mic },
  { id: "opportunities", label: "Opportunity Hub", icon: Briefcase },
  { id: "portfolio", label: "My Portfolio", icon: Award },
  { id: "analytics", label: "Career Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export const Sidebar = memo(function Sidebar({
  activeModule,
  onSelect,
  profile,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const renderNav = (isCollapsed: boolean) => (
    <div
      className={`flex h-full flex-col justify-between bg-[var(--bg-stone)] border-r border-[var(--border-hairline)] ${
        isCollapsed ? "w-[72px]" : "w-[252px]"
      }`}
    >
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--border-hairline)] shrink-0">
          {!isCollapsed ? (
            <button
              type="button"
              onClick={() => {
                onSelect("dashboard");
                onCloseMobile();
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <MiniIsoCubeMark className="w-7 h-7 shrink-0" />
              <div className="leading-tight">
                <span className="block text-base font-bold tracking-tight text-[var(--text-primary)]">
                  CareerOS
                </span>
                <span className="block text-[11px] text-[var(--text-secondary)]">
                  Learn · Build · Grow
                </span>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelect("dashboard")}
              aria-label="CareerOS Home"
              title="CareerOS"
              className="mx-auto cursor-pointer"
            >
              <MiniIsoCubeMark className="w-7 h-7" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav
          className="px-2.5 py-3 space-y-0.5 overflow-y-auto flex-1"
          aria-label="Primary Navigation"
        >
          {MODULE_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? "page" : undefined}
                aria-label={isCollapsed ? item.label : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 text-[13px] rounded-md transition-colors text-left whitespace-nowrap cursor-pointer border ${
                  isActive
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold border-[var(--accent-terracotta)] shadow-xs"
                    : "text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] font-medium"
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[var(--text-terracotta)]" : "text-[var(--text-secondary)]"
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {!isCollapsed && (
        <button
          type="button"
          onClick={() => {
            onSelect("settings");
            onCloseMobile();
          }}
          className="p-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left hover:bg-[var(--bg-stone)] transition-colors cursor-pointer shrink-0"
        >
          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {profile.name}
          </p>
          <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
            {profile.learningLevel} · {profile.targetRole}
          </p>
        </button>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0 no-print">
        {renderNav(collapsed)}
      </aside>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{renderNav(false)}</div>
        </div>
      )}
    </>
  );
});
