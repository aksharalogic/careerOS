import { useEffect, useState } from "react";
import { Check, Moon, RotateCcw, Save, Sun } from "lucide-react";
import { TECH_CAREERS_CATALOG } from "../data/careersCatalog";
import { safeExternalUrl } from "../lib/careerMetrics";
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
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setForm(state.profile);
  }, [state.profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (!form.name.trim()) {
      setValidationError("Full name is required.");
      return;
    }
    if (form.githubUrl.trim() && !safeExternalUrl(form.githubUrl)) {
      setValidationError("GitHub URL must start with http:// or https://.");
      return;
    }
    if (form.linkedinUrl.trim() && !safeExternalUrl(form.linkedinUrl)) {
      setValidationError("LinkedIn URL must start with http:// or https://.");
      return;
    }

    setSaving(true);
    setSavedNotice(false);
    try {
      await onUpdateProfile(form);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } catch {
      // Error banner is handled by parent useCareerOS hook
    } finally {
      setSaving(false);
    }
  };

  const handleThemeSwitch = async (theme: "light" | "dark") => {
    setForm((prev) => ({ ...prev, theme }));
    try {
      await onUpdateProfile({ theme });
    } catch {
      // Error banner is handled by parent useCareerOS hook
    }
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
          Student Preferences · Theme &amp; Learning Controls
        </p>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Update your B.Tech profile, learning pace, progressive stage locking, appearance mode, and portfolio links.
        </p>
      </section>

      <section className="cos-card p-6 space-y-4">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Appearance Mode
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Appearance mode">
          <button
            type="button"
            aria-pressed={form.theme === "light"}
            onClick={() => handleThemeSwitch("light")}
            className={`p-4 rounded-md border text-left transition-colors cursor-pointer flex items-center gap-3 ${
              form.theme === "light"
                ? "bg-[var(--bg-stone)] border-[var(--accent-terracotta)]"
                : "border-[var(--border-hairline)] hover:bg-[var(--bg-stone)]"
            }`}
          >
            <Sun className="w-5 h-5 text-[var(--text-terracotta)] shrink-0" aria-hidden="true" />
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
            aria-pressed={form.theme === "dark"}
            onClick={() => handleThemeSwitch("dark")}
            className={`p-4 rounded-md border text-left transition-colors cursor-pointer flex items-center gap-3 ${
              form.theme === "dark"
                ? "bg-[var(--bg-stone)] border-[var(--accent-terracotta)]"
                : "border-[var(--border-hairline)] hover:bg-[var(--bg-stone)]"
            }`}
          >
            <Moon className="w-5 h-5 text-[var(--text-slate)] shrink-0" aria-hidden="true" />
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

      <form onSubmit={handleSubmit} className="cos-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Student Profile &amp; Learning Preferences
          </h2>
          {savedNotice && (
            <span role="status" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-sage)]">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Changes saved
            </span>
          )}
        </div>

        {validationError && (
          <p role="alert" className="text-xs font-semibold text-[var(--text-terracotta)]">
            {validationError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-name" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Full Name
            </label>
            <input
              id="set-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label htmlFor="set-email" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Email
            </label>
            <input
              id="set-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-uni" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              University / Institute
            </label>
            <input
              id="set-uni"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-major" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Degree &amp; Branch
            </label>
            <input
              id="set-major"
              value={form.major}
              onChange={(e) => setForm({ ...form, major: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-grad" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Graduation Year
            </label>
            <input
              id="set-grad"
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-loc" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Location
            </label>
            <input
              id="set-loc"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-level" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Current Learning Level
            </label>
            <select
              id="set-level"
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
            <label htmlFor="set-goal" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Primary Career Goal
            </label>
            <select
              id="set-goal"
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
            <label htmlFor="set-daily-goal" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Daily Study Goal (minutes)
            </label>
            <input
              id="set-daily-goal"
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
            <label htmlFor="set-phone" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Phone
            </label>
            <input
              id="set-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-github" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              GitHub URL
            </label>
            <input
              id="set-github"
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-linkedin" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              LinkedIn URL
            </label>
            <input
              id="set-linkedin"
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="cos-input w-full px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="set-headline" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Portfolio Headline
          </label>
          <input
            id="set-headline"
            value={form.portfolioHeadline}
            onChange={(e) => setForm({ ...form, portfolioHeadline: e.target.value })}
            className="cos-input w-full px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="set-coursework" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Coursework &amp; Experience Summary
          </label>
          <textarea
            id="set-coursework"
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
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? "Saving..." : "Save Profile Settings"}
          </button>
        </div>
      </form>

      <section className="cos-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Reset Workspace
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Restore Akshara&apos;s default B.Tech CSE profile, sample projects, and starter progress.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="cos-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[var(--text-terracotta)] cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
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
              className="px-4 py-2 text-xs font-semibold rounded-md bg-[#974D32] text-[#F5F3ED] disabled:opacity-60 cursor-pointer"
            >
              {resetting ? "Resetting..." : "Confirm Reset"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
