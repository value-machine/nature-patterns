import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CopyButton } from "@/components/common/CopyButton";
import { renderWithProviders } from "tests/test-utils";

describe("CopyButton", () => {
  afterEach(() => vi.restoreAllMocks());

  it("should say copying is blocked, then offer it again, when the browser refuses", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    renderWithProviders(<CopyButton label="Copy link" getText={() => "text"} />);

    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(await screen.findByRole("button")).toHaveTextContent("Copying is blocked here");
    expect(screen.getByRole("status")).toHaveTextContent("Copying is blocked here");
    expect(
      await screen.findByRole("button", { name: "Copy link" }, { timeout: 3000 })
    ).toBeInTheDocument();
  });
});
