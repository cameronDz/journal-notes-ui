import { fireEvent, render, screen } from "@testing-library/react";
import LeftNavBar from "./leftNavBar";

describe("LeftNavBar tests", () => {
  it("find icons by role, seven total", async () => {
    render(<LeftNavBar />);
    expect(await screen.findAllByRole("button")).toHaveLength(7);
  });

  it("marks only the current page's icon", () => {
    render(<LeftNavBar currentName="create-v2" />);
    expect(screen.getByRole("button", { current: "page" })).toHaveAttribute(
      "title",
      "create",
    );
  });

  it("find icon by title and click, callback sends back name", async () => {
    const mockFunc = jest.fn();
    const title = "sign-in";
    render(<LeftNavBar onClick={mockFunc} />);
    fireEvent.click(await screen.findByTitle(title));
    expect(mockFunc).toHaveBeenCalledWith(title);
  });
});
