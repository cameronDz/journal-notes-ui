import { inputBaseClasses } from "@mui/material";
import { createTheme, darken, lighten } from "@mui/material/styles";
import { grey } from "@mui/material/colors";

// Keeps the Material-UI v4 look under MUI v5 and later. v5 changed these
// defaults:
// - the palette: v4 was indigo and pink, v5 is blue and purple. The status
//   colors (used by Alert) and the secondary text color changed too
// - a standard Alert: v5 tints it from the severity's light color, v4 from
//   its main color
// - a Button with no `color` prop: v4 "default" was grey and black, v5 makes
//   it primary. v5's "inherit" outlined border is black, v4's was light grey
// - DialogContent padding: v4 8px 24px, v5 20px 24px (and none on top right
//   after a DialogTitle)
// - dense inputs (`margin="dense"`): 2px taller in v5
// - multiline inputs: v5's taller line height makes each one 4px taller
// - a disabled Switch thumb: v4 grey[400], v5 grey[100]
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
