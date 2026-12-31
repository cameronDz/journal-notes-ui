import { inputBaseClasses } from "@mui/material";
import { createTheme, darken, lighten } from "@mui/material/styles";
import { grey } from "@mui/material/colors";

// The overrides below keep the Material-UI v4 look, which MUI v5 changed.
const v4OutlinedBorder = "rgba(0, 0, 0, 0.23)";

export const theme = createTheme({
  palette: {
    primary: { light: "#7986cb", main: "#3f51b5", dark: "#303f9f" },
    secondary: { light: "#ff4081", main: "#f50057", dark: "#c51162" },
    error: { light: "#e57373", main: "#f44336", dark: "#d32f2f" },
    warning: { light: "#ffb74d", main: "#ff9800", dark: "#f57c00" },
    info: { light: "#64b5f6", main: "#2196f3", dark: "#1976d2" },
    success: { light: "#81c784", main: "#4caf50", dark: "#388e3c" },
    text: { secondary: "rgba(0, 0, 0, 0.54)" },
  },
  components: {
    MuiAlert: {
      styleOverrides: {
        root: ({ ownerState, theme: { palette } }) => {
          if (ownerState.variant !== "standard") {
            return {};
          }
          // Alert sets ownerState.severity to "success" when it isn't given.
          const { main } = palette[(ownerState.color || ownerState.severity)!];
          return {
            backgroundColor: lighten(main, 0.9),
            color: darken(main, 0.6),
          };
        },
      },
    },
    MuiButton: {
      defaultProps: { color: "inherit" },
      styleOverrides: {
        outlined: ({ ownerState }) =>
          ownerState.color === "inherit"
            ? { borderColor: v4OutlinedBorder }
            : {},
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: "8px 24px",
          "&:first-of-type": { paddingTop: 20 },
          ".MuiDialogTitle-root + &": { paddingTop: 8 },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          [`&.${inputBaseClasses.multiline} > .${inputBaseClasses.input}`]: {
            lineHeight: "1.1876em",
          },
        },
        input: { ".MuiFormControl-marginDense &": { paddingTop: 1 } },
        multiline: { padding: "6px 0 7px" },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          "&.Mui-disabled, &.Mui-checked.Mui-disabled": { color: grey[400] },
        },
      },
    },
  },
});
