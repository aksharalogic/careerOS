import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createInitialCareerState } from "../server/store";
import { MODULE_ITEMS, Sidebar } from "../src/components/Sidebar";

describe("Sidebar", () => {
  const baseProfile = createInitialCareerState().profile;

  it("renders all 14 navigation modules and highlights the active page", () => {
    const onSelect = vi.fn();
    render(
      <Sidebar
        activeModule="learning"
        onSelect={onSelect}
        profile={baseProfile}
        collapsed={false}
        onToggleCollapse={vi.fn()}
        mobileOpen={false}
        onCloseMobile={vi.fn()}
      />
    );

    for (const item of MODULE_ITEMS) {
      const btn = screen.getByRole("button", { name: item.label });
      expect(btn).toBeInTheDocument();
      if (item.id === "learning") {
        expect(btn).toHaveAttribute("aria-current", "page");
      } else {
        expect(btn).not.toHaveAttribute("aria-current");
      }
    }
  });

  it("supports collapsing and expanding the desktop sidebar and clicking modules", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onToggleCollapse = vi.fn();

    const { rerender } = render(
      <Sidebar
        activeModule="dashboard"
        onSelect={onSelect}
        profile={baseProfile}
        collapsed={false}
        onToggleCollapse={onToggleCollapse}
        mobileOpen={false}
        onCloseMobile={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Career Analytics" }));
    expect(onSelect).toHaveBeenCalledWith("analytics");

    rerender(
      <Sidebar
        activeModule="analytics"
        onSelect={onSelect}
        profile={baseProfile}
        collapsed={true}
        onToggleCollapse={onToggleCollapse}
        mobileOpen={false}
        onCloseMobile={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
    expect(screen.getByRole("button", { name: "Career Explorer" })).toBeInTheDocument();
  });

  it("closes mobile navigation drawer when Escape is pressed", async () => {
    const user = userEvent.setup();
    const onCloseMobile = vi.fn();

    render(
      <Sidebar
        activeModule="dashboard"
        onSelect={vi.fn()}
        profile={baseProfile}
        collapsed={false}
        onToggleCollapse={vi.fn()}
        mobileOpen={true}
        onCloseMobile={onCloseMobile}
      />
    );

    expect(screen.getByRole("dialog", { name: "Mobile navigation" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onCloseMobile).toHaveBeenCalledTimes(1);
  });
});
