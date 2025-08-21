import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: { main: "#274C77" }, // Azul profundo
    background: { default: "#f3f7fd" }, // Fondo suave
  },
  typography: {
    allVariants: { fontSize: "0.90rem" },
  },
});