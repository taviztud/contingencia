import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: { main: "#274C77" }, // Azul profundo
    background: { default: "#f3f7fd" }, // Fondo suave
  },
  typography: {
    fontSize: 14, // Base font size
    allVariants: { 
      fontSize: "0.90rem",
    },
    subtitle1: {
      fontSize: "0.90rem",
      fontWeight: 600,
    },
    body2: {
      fontSize: "0.80rem",
    },
    caption: {
      fontSize: "0.80rem",
    },
  },
  components: {
    // TextField helper text font size
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontSize: "0.80rem",
        },
      },
    },
  },
});