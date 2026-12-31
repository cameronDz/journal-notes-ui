import { render, screen } from "@testing-library/react";
import { version } from "../../../package.json";
import AppFooter from "./appFooter";

describe("# AppFooter tests", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("## 01 - shows the current year", () => {
    jest.useFakeTimers({ now: new Date(2031, 5, 15) });
    render(<AppFooter />);
    expect(screen.getByText(/© 2031/)).toBeInTheDocument();
  });

  it("## 02 - shows the version from package.json", () => {
    render(<AppFooter />);
    expect(screen.getByText(new RegExp(`v${version}$`))).toBeInTheDocument();
  });
});
