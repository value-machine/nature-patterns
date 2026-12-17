import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "tests/test-utils";
import { ColorModeToggle } from "@/layouts/ColorModeToggle";

describe("ColorModeToggle", () => {
  const toggle = () => screen.getByRole("button", { name: /^Theme:/ });

  it("should name the current and next mode when first rendered", () => {
    renderWithProviders(<ColorModeToggle />);
    expect(toggle()).toHaveAccessibleName("Theme: System (click for Light)");
  });

  it("should cycle Light, Dark, System when clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ColorModeToggle />);

    await user.click(toggle());
    expect(toggle()).toHaveAccessibleName("Theme: Light (click for Dark)");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(toggle());
    expect(toggle()).toHaveAccessibleName("Theme: Dark (click for System)");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await user.click(toggle());
    expect(toggle()).toHaveAccessibleName("Theme: System (click for Light)");
  });

  it("should show the hover text as a tooltip when hovered", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ColorModeToggle />);

    await user.hover(toggle());

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Theme: System (click for Light)");
  });
});
