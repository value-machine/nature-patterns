import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NATURE_PATTERNS } from "@/features/nature-patterns/services/patternCatalog";
import { HomePage } from "./HomePage";
import { renderWithProviders } from "tests/test-utils";

describe("HomePage", () => {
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
