import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { CareerGraphState, ModuleId, StudentProfile } from "../types/career";

const MODULE_ALIAS_MAP: Record<string, ModuleId> = {
  overview: "dashboard",
  discovery: "explorer",
  skills: "assessment",
  roadmap: "learning",
};

export function resolveModuleId(id: ModuleId | string): ModuleId {
  return MODULE_ALIAS_MAP[id] || (id as ModuleId);
}

export function useCareerOS() {
  const [state, setState] = useState<CareerGraphState | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncState = useCallback((nextState: CareerGraphState) => {
    document.documentElement.classList.toggle("dark", nextState.profile.theme === "dark");
    setState(nextState);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<CareerGraphState>("/api/state")
      .then((data) => {
        if (!active) return;
        syncState(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load CareerOS workspace");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [syncState]);

  const updateProfile = useCallback(
    async (profile: Partial<StudentProfile>) => {
      try {
        const updated = await api.post<CareerGraphState>("/api/state/profile", profile);
        syncState(updated);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update settings");
        throw err;
      }
    },
    [syncState]
  );

  const toggleTheme = useCallback(() => {
    if (!state) return;
    const nextTheme = state.profile.theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    updateProfile({ theme: nextTheme }).catch(() => {});
  }, [state, updateProfile]);

  const resetWorkspace = useCallback(async () => {
    setError(null);
    try {
      const fresh = await api.post<CareerGraphState>("/api/state/reset");
      syncState(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset workspace");
    }
  }, [syncState]);

  const navigate = useCallback(
    (id: ModuleId | string, opts?: { topicId?: string; problemId?: string }) => {
      setError(null);
      if (opts?.topicId) setSelectedTopicId(opts.topicId);
      if (opts?.problemId) setSelectedProblemId(opts.problemId);
      setActiveModule(resolveModuleId(id));
    },
    []
  );

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const dismissError = useCallback(() => setError(null), []);

  return {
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
  };
}
