import { beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NATURE_PATTERNS } from "@/features/nature-patterns/services/patternCatalog";
import { HomePage } from "./HomePage";
import { renderWithProviders } from "tests/test-utils";

describe("HomePage", () => {
  // The chosen pattern lives in the address, which tests in one file share.
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("should show one button per catalog pattern when the page opens", () => {
    renderWithProviders(<HomePage />);

    const grid = screen.getByRole("group", { name: "Patterns" });
    expect(grid.querySelectorAll("button")).toHaveLength(NATURE_PATTERNS.length);
    expect(
      screen.getByRole("heading", { level: 2, name: "Cracked mud, scales, foam" })
    ).toBeInTheDocument();
  });

  it("should show the chosen pattern's sliders, presets and code when a thumbnail is pressed", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    await user.click(screen.getByRole("button", { name: "Spots, stripes, brain coral" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Spots, stripes, brain coral" })
    ).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Food" })).toHaveValue("0.0545");
    expect(screen.getByRole("button", { name: "Brain coral" })).toBeInTheDocument();
    expect(screen.getByText(/void main\(\)/)).toBeInTheDocument();
  });

  it("should put the slider back to its start value when reset is pressed", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);
    await user.click(screen.getByRole("button", { name: "Seed heads and leaf rosettes" }));
    await user.click(screen.getByRole("button", { name: "Half a degree less" }));
    expect(screen.getByRole("slider", { name: "Turn per leaf (°)" })).toHaveValue("137");

    await user.click(screen.getByRole("button", { name: "Reset sliders" }));

    expect(screen.getByRole("slider", { name: "Turn per leaf (°)" })).toHaveValue("137.5");
  });
});

describe("HomePage links", () => {
  const stageHeading = (): string | null => screen.getByRole("heading", { level: 2 }).textContent;

  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("should open the mode and slider values when the address names them", () => {
    window.history.replaceState(null, "", "/?pattern=lsystem-tree&a=30&b=4");
    renderWithProviders(<HomePage />);

    expect(stageHeading()).toBe("Trees from a grammar (L-system)");
    expect(screen.getByRole("button", { name: "Tree" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("slider", { name: "Turn angle (°)" })).toHaveValue("30");
    expect(screen.getByRole("slider", { name: "Generations" })).toHaveValue("4");
  });

  it("should show the first pattern when the address names an unknown one", () => {
    window.history.replaceState(null, "", "/?pattern=nope&a=1&b=2");
    renderWithProviders(<HomePage />);

    expect(stageHeading()).toBe(NATURE_PATTERNS[0].name);
  });

  it("should return to the earlier pattern with its values when Back is pressed", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);
    await user.click(screen.getByRole("button", { name: "Seed heads and leaf rosettes" }));
    await user.click(screen.getByRole("button", { name: "Half a degree less" }));
    await user.click(screen.getByRole("button", { name: "Clouds and fog" }));

    act(() => window.history.back());

    await waitFor(() => expect(stageHeading()).toBe("Seed heads and leaf rosettes"));
    expect(screen.getByRole("slider", { name: "Turn per leaf (°)" })).toHaveValue("137");

    act(() => window.history.forward());

    await waitFor(() => expect(stageHeading()).toBe("Clouds and fog"));
  });

  it("should rewrite the address without new history entries when a slider is dragged", async () => {
    window.history.replaceState(null, "", "/?pattern=phyllotaxis&a=137.5&b=260");
    renderWithProviders(<HomePage />);
    const entries = window.history.length;
    const slider = screen.getByRole("slider", { name: "Turn per leaf (°)" });

    for (const value of ["138", "139", "140"]) fireEvent.change(slider, { target: { value } });

    expect(slider).toHaveValue("140");
    expect(window.location.search).toContain("a=137.5");
    await waitFor(() => expect(window.location.search).toBe("?pattern=phyllotaxis&a=140&b=260"));
    expect(window.history.length).toBe(entries);
    expect(slider).toHaveValue("140");
  });

  it("should not pull the visitor back when a move starts before the slider is written", async () => {
    window.history.replaceState(null, "", "/?pattern=phyllotaxis&a=137.5&b=260");
    renderWithProviders(<HomePage />);
    fireEvent.change(screen.getByRole("slider", { name: "Turn per leaf (°)" }), {
      target: { value: "140" },
    });

    // The router changes the address first and shows the page once its code has loaded.
    window.history.pushState({ key: "next" }, "", "/toolbox");
    await new Promise((resolve) => window.setTimeout(resolve, 600));

    expect(window.location.pathname).toBe("/toolbox");
  });

  it("should keep a pattern's values when it was left with Back and is picked again", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);
    await user.click(screen.getByRole("button", { name: "Clouds and fog" }));
    await user.click(screen.getByRole("button", { name: "Seed heads and leaf rosettes" }));
    await user.click(screen.getByRole("button", { name: "Half a degree less" }));
    await waitFor(() => expect(window.location.search).toContain("a=137&"));
    act(() => window.history.back());
    await waitFor(() => expect(stageHeading()).toBe("Clouds and fog"));

    await user.click(screen.getByRole("button", { name: "Seed heads and leaf rosettes" }));

    expect(screen.getByRole("slider", { name: "Turn per leaf (°)" })).toHaveValue("137");
  });

  it("should copy the address of the picture on screen when Copy link is pressed", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    renderWithProviders(<HomePage />);
    await user.click(screen.getByRole("button", { name: "Seed heads and leaf rosettes" }));
    await user.click(screen.getByRole("button", { name: "Half a degree less" }));

    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/?pattern=phyllotaxis&a=137&b=260`
    );
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
  });
});

describe("HomePage filter", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("should leave only the thumbnails of a subject when its button is pressed", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    await user.click(screen.getByRole("button", { name: "Water" }));

    const grid = within(screen.getByRole("group", { name: "Patterns" }));
    const water = NATURE_PATTERNS.filter((p) => p.subject === "water").map((p) => p.name);
    expect(grid.getAllByRole("button").map((button) => button.textContent)).toEqual(water);

    await user.click(screen.getByRole("button", { name: "All" }));

    expect(grid.getAllByRole("button")).toHaveLength(NATURE_PATTERNS.length);
  });
});
