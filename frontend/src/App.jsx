import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./utils/theme";
import { FormularioAvisoSimple } from "./pages/FormularioAvisoSimple";
import { PanelAdmin } from "./pages/PanelAdmin";
import { Navigation } from "./components/Navigation";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Navigation />
        <Routes>
          <Route path="/" element={<FormularioAvisoSimple />} />
          <Route path="/admin" element={<PanelAdmin />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;