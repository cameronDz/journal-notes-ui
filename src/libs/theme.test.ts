import { darken, lighten } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";
import { theme } from "./theme";

// MUI types each override as optional and as any kind of style. These are
// the style functions that theme.ts defines.
type StyleFunction = (props: {
  ownerState: Record<string, string>;
  theme?: Theme;
}) => Record<string, unknown>;

const components = theme.components!;

describe("# theme tests", () => {
  const alertRoot = components.MuiAlert!.styleOverrides!.root as StyleFunction;
  const outlined = components.MuiButton!.styleOverrides!
    .outlined as StyleFunction;

  it("## 01 - keeps the Material-UI v4 primary and secondary colors", () => {
    expect(theme.palette.primary.main).toBe("#3f51b5");
    expect(theme.palette.secondary.main).toBe("#f50057");
  });

  it("## 02 - tints a standard Alert from its severity's main color", () => {
    const ownerState = { severity: "error", variant: "standard" };
    const { main } = theme.palette.error;
    expect(alertRoot({ ownerState, theme })).toEqual({
      backgroundColor: lighten(main, 0.9),
      color: darken(main, 0.6),
    });
  });

  it("## 03 - prefers the Alert color prop over its severity", () => {
    const ownerState = {
      color: "info",
      severity: "error",
      variant: "standard",
    };
    const { main } = theme.palette.info;
    expect(alertRoot({ ownerState, theme }).color).toBe(darken(main, 0.6));
  });

  it("## 04 - leaves filled and outlined Alerts alone", () => {
    for (const variant of ["filled", "outlined"]) {
      const ownerState = { severity: "error", variant };
      expect(alertRoot({ ownerState, theme })).toEqual({});
    }
  });

  it("## 05 - gives Buttons the inherit color by default", () => {
    expect(components.MuiButton!.defaultProps!.color).toBe("inherit");
  });

  it("## 06 - uses the light grey border only on inherit outlined Buttons", () => {
    expect(outlined({ ownerState: { color: "inherit" } })).toEqual({
      borderColor: "rgba(0, 0, 0, 0.23)",
    });
    expect(outlined({ ownerState: { color: "primary" } })).toEqual({});
  });

  it("## 07 - keeps the v4 line height on multiline inputs", () => {
    const root = components.MuiInputBase!.styleOverrides!.root as Record<
      string,
      unknown
    >;
    const selector = "&.MuiInputBase-multiline > .MuiInputBase-input";
    expect(root[selector]).toEqual({ lineHeight: "1.1876em" });
  });
});
