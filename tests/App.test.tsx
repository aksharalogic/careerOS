import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialCareerState } from "../server/store";
import App from "../src/App";
import type { CareerGraphState } from "../src/types/career";

function mockFetchWithState(initialState: CareerGraphState) {
  let current = structuredClone(initialState);
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const body = init?.body ? JSON.parse(String(init.body)) : {};

    if (url.endsWith("/api/state")) {
      return new Response(JSON.stringify(current), { status: 200 });
    }
    if (url.endsWith("/api/state/profile")) {
      current = { ...current, profile: { ...current.profile, ...body } };
      return new Response(JSON.stringify(current), { status: 200 });
    }
    if (url.endsWith("/api/tasks/toggle")) {
      current = {
        ...current,
        dailyTasks: current.dailyTasks.map((t) =>
          t.id === body.taskId ? { ...t, completed: !t.completed } : t
        ),
      };
      return new Response(JSON.stringify(current), { status: 200 });
    }
    return new Response(JSON.stringify({ error: `Unhandled route ${url}` }), { status: 404 });
  });
}

describe("App integration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.classList.remove("dark");
  });

  it("renders dashboard bento metrics, weekly learning progress, milestones, and navigates across modules", async () => {
    const user = userEvent.setup();
    const initial = createInitialCareerState();
    mockFetchWithState(initial);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Akshara/i })).toBeInTheDocument();
    });

    expect(screen.getByText("Weekly Learning Progress")).toBeInTheDocument();
    expect(screen.getByText("Upcoming Milestones")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Continue Learning" })).toBeInTheDocument();

    // Navigate through key sections via Sidebar (lazy-loaded modules with Suspense)
    await user.click(screen.getByRole("button", { name: "Career Explorer" }));
    expect(await screen.findByRole("heading", { name: "Career Explorer" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Skill Assessment" }));
    expect(await screen.findByRole("heading", { name: "Skill Assessment" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "My Learning Path" }));
    expect(await screen.findByRole("heading", { name: "My Learning Path" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Project Lab" }));
    expect(await screen.findByRole("heading", { name: "Project Lab" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Resume Studio" }));
    expect(await screen.findByRole("heading", { name: "Resume Studio" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Interview Preparation" }));
    expect(
      await screen.findByRole("heading", { name: "Interview Preparation" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Opportunity Hub" }));
    expect(await screen.findByRole("heading", { name: "Opportunity Hub" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Career Analytics" }));
    expect(await screen.findByRole("heading", { name: "Career Analytics" })).toBeInTheDocument();

    // Toggle theme and verify dark class on html element
    await user.click(screen.getByRole("button", { name: /Toggle Light or Dark mode/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  }, 15000);

  it("displays accessible error fallback when initial state fetch fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Workspace offline" }), { status: 500 })
    );

    render(<App />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Unable to open CareerOS/i);
    expect(alert).toHaveTextContent(/Workspace offline/i);
  });
});
