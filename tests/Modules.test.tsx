import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialCareerState } from "../server/store";
import { ModuleAgent } from "../src/components/ModuleAgent";
import { ModuleCodingArena } from "../src/components/ModuleCodingArena";
import { ModuleExplorer } from "../src/components/ModuleExplorer";
import { ModuleLearningPath } from "../src/components/ModuleLearningPath";
import { ModuleOpportunities } from "../src/components/ModuleOpportunities";
import { ModuleProjects } from "../src/components/ModuleProjects";
import { ModuleResume } from "../src/components/ModuleResume";
import { ModuleSettings } from "../src/components/ModuleSettings";
import type { CareerGraphState } from "../src/types/career";

describe("Core CareerOS Module Workflows & Edge Cases", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ModuleExplorer selects careers with accessible buttons and submits AI match ranking", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const updated: CareerGraphState = {
      ...initial,
      discoveryTracks: [
        {
          id: "track-ai-test",
          roleTitle: "AI & ML Engineer",
          fitScore: 95,
          summary: "Builds and evaluates applied ML pipelines.",
          whyItFits: "Matches Python and math foundation.",
          dayInTheLife: "Evaluate model outputs and clean datasets.",
          coreSkills: ["Python", "PyTorch"],
          entryRoles: ["ML Engineering Intern"],
        },
      ],
    };
    const onStateChange = vi.fn();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ tracks: updated.discoveryTracks, state: updated }), {
        status: 200,
      })
    );

    render(
      <ModuleExplorer
        state={initial}
        onStateChange={onStateChange}
        onNavigate={vi.fn()}
        onError={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /Compare Careers/i }));
    expect(screen.getByText(/Side-by-Side Career Comparison/i)).toBeInTheDocument();

    const input = screen.getByLabelText(/Ask AI to Rank Your Top Career Matches/i);
    await user.type(input, "I enjoy AI systems and Python");
    await user.click(screen.getByRole("button", { name: "Recommend Matches" }));

    await waitFor(() => {
      expect(onStateChange).toHaveBeenCalledWith(updated);
    });
  });

  it("ModuleOpportunities debounces search, renders empty state, and adds a new opportunity", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const withNew = {
      ...initial,
      opportunities: [
        {
          id: "opp-new-1",
          company: "FOSS Hack",
          role: "Student Maintainer",
          category: "Hackathon" as const,
          location: "Bengaluru",
          deadline: "June 15, 2026",
          requiredSkills: ["TypeScript"],
          description: "Open-source hackathon build",
          sourceType: "User Added" as const,
          matchScore: null,
          matchRationale: "",
          missingPrerequisites: [],
          saved: true,
          applicationStatus: "Saved" as const,
        },
        ...initial.opportunities,
      ],
    };
    const onStateChange = vi.fn();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(withNew), { status: 200 })
    );

    render(
      <ModuleOpportunities state={initial} onStateChange={onStateChange} onError={vi.fn()} />
    );

    const search = screen.getByLabelText(/Search opportunities/i);
    await user.type(search, "nonexistent-xyz-role");
    expect(await screen.findByText("No matching opportunities")).toBeInTheDocument();

    await user.clear(search);
    await user.click(screen.getByRole("button", { name: "Add Opportunity" }));
    await user.type(screen.getByLabelText("Company / Organizer"), "FOSS Hack");
    await user.type(screen.getByLabelText("Role / Program Title"), "Student Maintainer");
    await user.click(screen.getByRole("button", { name: "Save to Opportunity Hub" }));

    await waitFor(() => {
      expect(onStateChange).toHaveBeenCalledWith(withNew);
    });
  });

  it("ModuleLearningPath toggles Concise/Full density and Weekly Study Plan table", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();

    render(
      <ModuleLearningPath
        state={initial}
        onStateChange={vi.fn()}
        onNavigate={vi.fn()}
        onError={vi.fn()}
      />
    );

    expect(screen.getByRole("columnheader", { name: "Concept" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Full Notes" }));
    expect(screen.queryByRole("columnheader", { name: "Concept" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Weekly Study Plan/i }));
    expect(screen.getByRole("columnheader", { name: "Milestone & Deliverable" })).toBeInTheDocument();
  });

  it("ModuleResume renders ATS audit table and calls AI JD match endpoint", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const tailored = {
      ...initial,
      resume: {
        ...initial.resume,
        tailoredSummary: "Updated tailored summary for Backend Intern.",
      },
    };
    const onStateChange = vi.fn();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ resume: tailored.resume, state: tailored }), { status: 200 })
    );

    render(<ModuleResume state={initial} onStateChange={onStateChange} onError={vi.fn()} />);

    expect(screen.getByRole("columnheader", { name: "ATS Audit" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Run AI JD Match & Feedback/i }));

    await waitFor(() => {
      expect(onStateChange).toHaveBeenCalledWith(tailored);
    });
  });

  it("ModuleAgent renders structured Markdown and confirms suggested tool actions", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const withCoachReply = {
      ...initial,
      agentMessages: [
        ...initial.agentMessages,
        {
          id: "msg-coach-test",
          role: "agent" as const,
          intent: "study_plan",
          text: "### Weekly Target\n- Master **Two Pointers** in `Coding Arena`.",
          timestamp: new Date().toISOString(),
          toolActions: [
            {
              module: "learning",
              action_name: "add_roadmap_milestone",
              parameters_json: JSON.stringify({ title: "Two Pointers Sprint", week: 5 }),
              requires_user_confirmation: true,
              executed: false,
            },
          ],
        },
      ],
    };
    const onStateChange = vi.fn();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(withCoachReply), { status: 200 })
    );

    render(
      <ModuleAgent
        state={withCoachReply}
        onStateChange={onStateChange}
        onNavigate={vi.fn()}
        onError={vi.fn()}
      />
    );

    expect(screen.getByText("Weekly Target")).toBeInTheDocument();
    expect(screen.getByText("Two Pointers")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add to Study Plan" }));
    await waitFor(() => {
      expect(onStateChange).toHaveBeenCalledWith(withCoachReply);
    });
  });

  it("ModuleSettings validates external URLs and confirms workspace reset", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const onUpdateProfile = vi.fn().mockResolvedValue(undefined);
    const onReset = vi.fn().mockResolvedValue(undefined);

    render(
      <ModuleSettings
        state={initial}
        onUpdateProfile={onUpdateProfile}
        onReset={onReset}
      />
    );

    const ghInput = screen.getByLabelText("GitHub URL");
    await user.clear(ghInput);
    await user.type(ghInput, "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: /Save Profile Settings/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/http:\/\/ or https:\/\//i);
    expect(onUpdateProfile).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Reset Workspace" }));
    await user.click(screen.getByRole("button", { name: "Confirm Reset" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("ModuleCodingArena filters problems and displays live execution results", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const onStateChange = vi.fn();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          executed: true,
          executionMode: "live-js",
          passedAll: true,
          stdout: "ok",
          results: [{ label: "Case 1", passed: true, expected: "6", actual: "6" }],
          state: initial,
        }),
        { status: 200 }
      )
    );

    render(
      <ModuleCodingArena state={initial} onStateChange={onStateChange} onError={vi.fn()} />
    );

    await user.click(screen.getByRole("button", { name: "Run & Test Code" }));
    expect(await screen.findByText("All Test Cases Passed")).toBeInTheDocument();
    expect(onStateChange).toHaveBeenCalledWith(initial);
  });

  it("ModuleProjects validates GitHub URLs before submitting custom projects", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    const onError = vi.fn();

    render(
      <ModuleProjects state={initial} onStateChange={vi.fn()} onError={onError} />
    );

    await user.click(screen.getByRole("button", { name: /Add Custom Project/i }));
    await user.type(screen.getByLabelText("Project Title"), "Unsafe Link Test");
    await user.type(screen.getByLabelText("Description"), "Testing URL guard");
    await user.type(screen.getByLabelText(/GitHub Repo URL/i), "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Create Project" }));

    expect(onError).toHaveBeenCalledWith(
      "Please enter a valid https:// GitHub URL or leave the field blank."
    );
  });
});
