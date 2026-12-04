import { Suspense, lazy } from "react";
import { AlertCircle, Menu, Moon, Sun, X } from "lucide-react";
import { DashboardView } from "./components/DashboardView";
import { MODULE_ITEMS, Sidebar } from "./components/Sidebar";
import { useCareerOS } from "./hooks/useCareerOS";

const ModuleLearningPath = lazy(() =>
  import("./components/ModuleLearningPath").then((m) => ({ default: m.ModuleLearningPath }))
);
const ModuleCodingArena = lazy(() =>
  import("./components/ModuleCodingArena").then((m) => ({ default: m.ModuleCodingArena }))
);
const ModuleProjects = lazy(() =>
  import("./components/ModuleProjects").then((m) => ({ default: m.ModuleProjects }))
);
const ModuleAgent = lazy(() =>
  import("./components/ModuleAgent").then((m) => ({ default: m.ModuleAgent }))
);
const ModuleExplorer = lazy(() =>
  import("./components/ModuleExplorer").then((m) => ({ default: m.ModuleExplorer }))
);
const ModuleAssessment = lazy(() =>
  import("./components/ModuleAssessment").then((m) => ({ default: m.ModuleAssessment }))
);
const ModuleGames = lazy(() =>
  import("./components/ModuleGames").then((m) => ({ default: m.ModuleGames }))
);
const ModuleResume = lazy(() =>
  import("./components/ModuleResume").then((m) => ({ default: m.ModuleResume }))
);
const ModuleInterviews = lazy(() =>
  import("./components/ModuleInterviews").then((m) => ({ default: m.ModuleInterviews }))
);
const ModuleOpportunities = lazy(() =>
  import("./components/ModuleOpportunities").then((m) => ({ default: m.ModuleOpportunities }))
);
const ModulePortfolio = lazy(() =>
  import("./components/ModulePortfolio").then((m) => ({ default: m.ModulePortfolio }))
);
const ModuleAnalytics = lazy(() =>
  import("./components/ModuleAnalytics").then((m) => ({ default: m.ModuleAnalytics }))
);
const ModuleSettings = lazy(() =>
  import("./components/ModuleSettings").then((m) => ({ default: m.ModuleSettings }))
);

function ModuleSkeleton() {
  return (
    <div className="cos-card p-6 space-y-4" aria-busy="true" aria-label="Loading module">
      <div className="h-6 w-48 bg-[var(--bg-muted)] rounded animate-pulse" />
      <div className="h-4 w-full max-w-xl bg-[var(--bg-muted)] rounded animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="h-32 bg-[var(--bg-stone)] rounded border border-[var(--border-hairline)] animate-pulse" />
        <div className="h-32 bg-[var(--bg-stone)] rounded border border-[var(--border-hairline)] animate-pulse" />
      </div>
    </div>
  );
}

export default function App() {
  const {
    state,
    activeModule,
    selectedTopicId,
    selectedProblemId,
    sidebarCollapsed,
    mobileOpen,
    loading,
    error,
    setError,
    dismissError,
    setMobileOpen,
    toggleSidebarCollapsed,
    syncState,
    updateProfile,
    toggleTheme,
    resetWorkspace,
    navigate,
  } = useCareerOS();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" aria-busy="true">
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
        <div className="max-w-md cos-card p-6 space-y-4" role="alert">
          <h1 className="text-lg font-semibold">Unable to open CareerOS</h1>
          <p className="text-sm text-[var(--text-terracotta)]">
            {error || "Server did not return workspace data."}
          </p>
          <button
            type="button"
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--accent-navy)] focus:text-[#F5F3ED] focus:rounded-md focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      <Sidebar
        activeModule={activeModule}
        onSelect={(id) => navigate(id)}
        profile={state.profile}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] px-4 sm:px-8 flex items-center justify-between gap-6 shrink-0 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
              <button
                type="button"
                onClick={() => navigate("dashboard")}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap cursor-pointer"
              >
                CareerOS
              </button>
              <span className="text-[var(--border-hairline)]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[var(--text-primary)] truncate">
                {currentNav?.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark mode"
              className="cos-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              {state.profile.theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate("agent")}
              className="cos-btn-primary px-4 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              AI Career Coach
            </button>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 sm:px-8 py-6 max-w-[1320px] w-full mx-auto space-y-6 focus:outline-none"
        >
          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 bg-[var(--bg-stone)] border border-[var(--accent-terracotta)] rounded-md px-4 py-3 text-sm no-print"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-[var(--text-terracotta)] shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={dismissError}
                aria-label="Dismiss error"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {activeModule === "dashboard" ? (
            <DashboardView
              state={state}
              onNavigate={navigate}
              onStateChange={syncState}
              onError={setError}
            />
          ) : (
            <Suspense fallback={<ModuleSkeleton />}>
              {activeModule === "learning" && (
                <ModuleLearningPath
                  state={state}
                  initialTopicId={selectedTopicId}
                  onStateChange={syncState}
                  onNavigate={navigate}
                  onError={setError}
                />
              )}
              {activeModule === "arena" && (
                <ModuleCodingArena
                  state={state}
                  initialProblemId={selectedProblemId}
                  onStateChange={syncState}
                  onError={setError}
                />
              )}
              {activeModule === "projects" && (
                <ModuleProjects state={state} onStateChange={syncState} onError={setError} />
              )}
              {activeModule === "agent" && (
                <ModuleAgent
                  state={state}
                  onStateChange={syncState}
                  onNavigate={navigate}
                  onError={setError}
                />
              )}
              {activeModule === "explorer" && (
                <ModuleExplorer
                  state={state}
                  onStateChange={syncState}
                  onNavigate={navigate}
                  onError={setError}
                />
              )}
              {activeModule === "assessment" && (
                <ModuleAssessment
                  state={state}
                  onStateChange={syncState}
                  onNavigate={navigate}
                  onError={setError}
                />
              )}
              {activeModule === "games" && (
                <ModuleGames state={state} onStateChange={syncState} onError={setError} />
              )}
              {activeModule === "resume" && (
                <ModuleResume state={state} onStateChange={syncState} onError={setError} />
              )}
              {activeModule === "interviews" && (
                <ModuleInterviews state={state} onStateChange={syncState} onError={setError} />
              )}
              {activeModule === "opportunities" && (
                <ModuleOpportunities state={state} onStateChange={syncState} onError={setError} />
              )}
              {activeModule === "portfolio" && (
                <ModulePortfolio state={state} onNavigate={navigate} />
              )}
              {activeModule === "analytics" && (
                <ModuleAnalytics state={state} onNavigate={navigate} />
              )}
              {activeModule === "settings" && (
                <ModuleSettings
                  state={state}
                  onUpdateProfile={updateProfile}
                  onReset={resetWorkspace}
                />
              )}
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
}
