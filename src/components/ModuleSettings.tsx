import { useEffect, useState } from "react";
import { Check, Moon, RotateCcw, Save, Sun } from "lucide-react";
import { TECH_CAREERS_CATALOG } from "../data/careersCatalog";
import type { CareerGraphState, LearningLevel, StudentProfile } from "../types/career";

interface ModuleSettingsProps {
  state: CareerGraphState;
  onUpdateProfile: (profile: Partial<StudentProfile>) => Promise<void>;
  onReset: () => Promise<void>;
}

const LEARNING_LEVELS: LearningLevel[] = [
  "Absolute Beginner",
  "Beginner",
  "Intermediate",
  "Project Builder",
];

export function ModuleSettings({
  state,
  onUpdateProfile,
  onReset,
}: ModuleSettingsProps) {
  const [form, setForm] = useState<StudentProfile>(state.profile);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setForm(state.profile);
  }, [state.profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onUpdateProfile(form);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  const handleThemeSwitch = async (theme: "light" | "dark") => {
    setForm((prev) => ({ ...prev, theme }));
    await onUpdateProfile({ theme });
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await onReset();
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="cos-card p-6">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Student Preferences · Theme & Learning Controls
        </p>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Update your B.Tech profile, learning pace, progressive stage locking, appearance mode, and portfolio links.
        </p>
      </section>

      {/* Appearance & Theme */}
      <section className="cos-card p-6 space-y-4">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Appearance Mode
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleThemeSwitch("light")}
            className={`p-4 rounded-md border text-left transition-colors cursor-pointer flex items-center gap-3 ${
              form.theme === "light"
                ? "bg-[var(--bg-stone)] border-[var(--accent-terracotta)]"
                : "border-[var(--border-hairline)] hover:bg-[var(--bg-stone)]/50"
            }`}
          >
            <Sun className="w-5 h-5 text-[var(--accent-terracotta)] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Light Mode (Warm Ivory)
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Editorial ivory canvas with sage, navy, and terracotta accents.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleThemeSwitch("dark")}
            className={`p-4 rounded-md border text-left transition-colors cursor-pointer flex items-center gap-3 ${
              form.theme === "dark"
                ? "bg-[var(--bg-stone)] border-[var(--accent-terracotta)]"
                : "border-[var(--border-hairline)] hover:bg-[var(--bg-stone)]/50"
            }`}
          >
            <Moon className="w-5 h-5 text-[var(--accent-slate)] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Dark Mode (Deep Slate)
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Low-glare slate surfaces tuned for late-night coding sessions.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Profile & Learning Preferences Form */}
      <form onSubmit={handleSubmit} className="cos-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Student Profile & Learning Preferences
          </h2>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-sage)]">
              <Check className="w-3.5 h-3.5" />
              Changes saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Full Name
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              University / Institute
            </label>
            <input
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Degree & Branch
            </label>
            <input
              value={form.major}
              onChange={(e) => setForm({ ...form, major: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Graduation Year
            </label>
            <input
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Location
            </label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Current Learning Level
            </label>
            <select
              value={form.learningLevel}
              onChange={(e) =>
                setForm({ ...form, learningLevel: e.target.value as LearningLevel })
              }
              className="cos-input w-full px-3 py-2 text-sm"
            >
              {LEARNING_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Primary Career Goal
            </label>
            <select
              value={form.targetRole}
              onChange={(e) => {
                const selected = TECH_CAREERS_CATALOG.find((c) => c.title === e.target.value);
                setForm({
                  ...form,
                  targetRole: e.target.value,
                  careerGoalId: selected?.id || form.careerGoalId,
                });
              }}
              className="cos-input w-full px-3 py-2 text-sm"
            >
              {TECH_CAREERS_CATALOG.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Daily Study Goal (minutes)
            </label>
            <input
              type="number"
              min={10}
              max={240}
              value={form.dailyGoalMinutes}
              onChange={(e) =>
                setForm({ ...form, dailyGoalMinutes: Number(e.target.value) || 45 })
              }
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Phone
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              GitHub URL
            </label>
            <input
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              LinkedIn URL
            </label>
            <input
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Portfolio Headline
          </label>
          <input
            value={form.portfolioHeadline}
            onChange={(e) => setForm({ ...form, portfolioHeadline: e.target.value })}
            className="cos-input w-full px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Coursework & Experience Summary
          </label>
          <textarea
            rows={3}
            value={form.courseworkAndExperience}
            onChange={(e) =>
              setForm({ ...form, courseworkAndExperience: e.target.value })
            }
            className="cos-input w-full px-3 py-2 text-sm"
          />
        </div>

        <label className="cos-surface p-3.5 flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.progressiveUnlock}
            onChange={(e) =>
              setForm({ ...form, progressiveUnlock: e.target.checked })
            }
            className="mt-1 accent-[var(--accent-navy)]"
          />
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              Enable Progressive Stage Unlock in My Learning Path
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              When checked, each new learning stage unlocks cleanly as you complete topics from the previous stage. Uncheck if you want free access to all 8 stages immediately.
            </p>
          </div>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="cos-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Profile Settings"}
          </button>
        </div>
      </form>

      {/* Workspace Reset */}
      <section className="cos-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Reset Workspace
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Restore Akshara's default B.Tech CSE profile, sample projects, and starter progress.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="cos-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--accent-terracotta)] cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Workspace
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="cos-btn-secondary px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              disabled={resetting}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-[var(--accent-terracotta)] text-white disabled:opacity-60 cursor-pointer"
            >
              {resetting ? "Resetting..." : "Confirm Reset"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
