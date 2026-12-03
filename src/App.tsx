import { useEffect, useState } from "react";
import { AlertCircle, Menu, Moon, Sun, X } from "lucide-react";
import { DashboardView } from "./components/DashboardView";
import { ModuleAgent } from "./components/ModuleAgent";
import { ModuleAnalytics } from "./components/ModuleAnalytics";
import { ModuleAssessment } from "./components/ModuleAssessment";
import { ModuleCodingArena } from "./components/ModuleCodingArena";
import { ModuleExplorer } from "./components/ModuleExplorer";
import { ModuleGames } from "./components/ModuleGames";
import { ModuleInterviews } from "./components/ModuleInterviews";
import { ModuleLearningPath } from "./components/ModuleLearningPath";
import { ModuleOpportunities } from "./components/ModuleOpportunities";
import { ModulePortfolio } from "./components/ModulePortfolio";
import { ModuleProjects } from "./components/ModuleProjects";
import { ModuleResume } from "./components/ModuleResume";
import { ModuleSettings } from "./components/ModuleSettings";
import { MODULE_ITEMS, Sidebar } from "./components/Sidebar";
import { api } from "./lib/api";
import type { CareerGraphState, ModuleId, StudentProfile } from "./types/career";

export default function App() {
  const [state, setState] = useState<CareerGraphState | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<CareerGraphState>("/api/state")
      .then((data) => {
        setState(data);
        document.documentElement.classList.toggle("dark", data.profile.theme === "dark");
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load CareerOS workspace")
      )
      .finally(() => setLoading(false));
  }, []);

  const syncThemeClass = (nextState: CareerGraphState) => {
    document.documentElement.classList.toggle("dark", nextState.profile.theme === "dark");
    setState(nextState);
  };

  const handleUpdateProfile = async (profile: Partial<StudentProfile>) => {
    try {
      const updated = await api.post<CareerGraphState>("/api/state/profile", profile);
      syncThemeClass(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update settings");
      throw err;
    }
  };

  const handleToggleTheme = () => {
    if (!state) return;
    const nextTheme = state.profile.theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    handleUpdateProfile({ theme: nextTheme }).catch(() => {});
  };

  const handleReset = async () => {
    setError(null);
    try {
      const fresh = await api.post<CareerGraphState>("/api/state/reset");
      syncThemeClass(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset workspace");
    }
  };

  const navigateWithOptionalFocus = (
    id: ModuleId | string,
    opts?: { topicId?: string; problemId?: string }
  ) => {
    setError(null);
    const aliasMap: Record<string, ModuleId> = {
      overview: "dashboard",
      discovery: "explorer",
      skills: "assessment",
      roadmap: "learning",
    };
    const resolved = aliasMap[id] || (id as ModuleId);
    if (opts?.topicId) setSelectedTopicId(opts.topicId);
    if (opts?.problemId) setSelectedProblemId(opts.problemId);
    setActiveModule(resolved);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md cos-card p-6 space-y-3">
          <div className="h-5 w-44 bg-[var(--bg-muted)] rounded animate-pulse" />
          <div className="h-4 w-full bg-[var(--bg-muted)] rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-[var(--bg-muted)] rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md cos-card p-6 space-y-4">
          <h1 className="text-lg font-semibold">Unable to open CareerOS</h1>
          <p className="text-sm text-[var(--accent-terracotta)]">
            {error || "Server did not return workspace data."}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="cos-btn-primary px-4 py-2 text-sm font-medium cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const currentNav = MODULE_ITEMS.find((m) => m.id === activeModule);

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        activeModule={activeModule}
        onSelect={(id) => navigateWithOptionalFocus(id)}
        profile={state.profile}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--bg-surface)]/85 border-b border-[var(--border-hairline)] px-4 sm:px-8 flex items-center justify-between gap-6 shrink-0 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
              <button
                onClick={() => setActiveModule("dashboard")}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap cursor-pointer"
              >
                CareerOS
              </button>
              <span className="text-[var(--border-hairline)]">/</span>
              <span className="font-semibold text-[var(--text-primary)] truncate">
                {currentNav?.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleToggleTheme}
              aria-label="Toggle Light or Dark mode"
              className="cos-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              {state.profile.theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
            <button
              onClick={() => setActiveModule("agent")}
              className="cos-btn-primary px-4 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              AI Career Coach
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1320px] w-full mx-auto space-y-6">
          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 bg-[var(--bg-stone)] border border-[var(--accent-terracotta)] rounded-md px-4 py-3 text-sm no-print"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeModule === "dashboard" && (
            <DashboardView
              state={state}
              onNavigate={navigateWithOptionalFocus}
              onStateChange={syncThemeClass}
              onError={setError}
            />
          )}
          {activeModule === "learning" && (
            <ModuleLearningPath
              state={state}
              initialTopicId={selectedTopicId}
              onStateChange={syncThemeClass}
              onNavigate={navigateWithOptionalFocus}
              onError={setError}
            />
          )}
          {activeModule === "arena" && (
            <ModuleCodingArena
              state={state}
              initialProblemId={selectedProblemId}
              onStateChange={syncThemeClass}
              onError={setError}
            />
          )}
          {activeModule === "projects" && (
            <ModuleProjects state={state} onStateChange={syncThemeClass} onError={setError} />
          )}
          {activeModule === "agent" && (
            <ModuleAgent
              state={state}
              onStateChange={syncThemeClass}
              onNavigate={navigateWithOptionalFocus}
              onError={setError}
            />
          )}
          {activeModule === "explorer" && (
            <ModuleExplorer
              state={state}
              onStateChange={syncThemeClass}
              onNavigate={navigateWithOptionalFocus}
              onError={setError}
            />
          )}
          {activeModule === "assessment" && (
            <ModuleAssessment
              state={state}
              onStateChange={syncThemeClass}
              onNavigate={navigateWithOptionalFocus}
              onError={setError}
            />
          )}
          {activeModule === "games" && (
            <ModuleGames state={state} onStateChange={syncThemeClass} onError={setError} />
          )}
          {activeModule === "resume" && (
            <ModuleResume state={state} onStateChange={syncThemeClass} onError={setError} />
          )}
          {activeModule === "interviews" && (
            <ModuleInterviews state={state} onStateChange={syncThemeClass} onError={setError} />
          )}
          {activeModule === "opportunities" && (
            <ModuleOpportunities state={state} onStateChange={syncThemeClass} onError={setError} />
          )}
          {activeModule === "portfolio" && (
            <ModulePortfolio state={state} onNavigate={navigateWithOptionalFocus} />
          )}
          {activeModule === "analytics" && (
            <ModuleAnalytics state={state} onNavigate={navigateWithOptionalFocus} />
          )}
          {activeModule === "settings" && (
            <ModuleSettings
              state={state}
              onUpdateProfile={handleUpdateProfile}
              onReset={handleReset}
            />
          )}
        </main>
      </div>
    </div>
  );
}
