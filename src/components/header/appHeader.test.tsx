import { render, screen } from "@testing-library/react";
import AppHeader from "./appHeader";

describe("AppHeader tests", () => {
  it.each([
    [true, "Signed in"],
    [false, "Not signed in"],
  ])("shows the title, and isSignedIn=%s as %s", (isSignedIn, status) => {
    render(<AppHeader isSignedIn={isSignedIn} title="Notes List" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Notes List",
    );
    expect(screen.getByText(status)).toBeVisible();
  });
});
