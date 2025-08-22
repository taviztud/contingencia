import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider, CssBaseline, CircularProgress, Box } from "@mui/material";
import { theme } from "./utils/theme";
import { Navigation } from "./components/Navigation";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Lazy load components for better performance
const FormularioAviso = React.lazy(() => 
  import("./pages/FormularioAviso").then(module => ({ default: module.FormularioAviso }))
);
const PanelAdmin = React.lazy(() => 
  import("./pages/PanelAdmin").then(module => ({ default: module.PanelAdmin }))
);

// Loading component
const LoadingSpinner = () => (
  <div className="flex-center" style={{ minHeight: "50vh" }}>
    <CircularProgress size={40} />
  </div>
);

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="app">
        <AuthProvider>
          <Router>
            <Navigation />
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<FormularioAviso />} />
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute requireAdmin={true}>
                      <PanelAdmin />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </Suspense>
          </Router>
        </AuthProvider>
      </div>
    </ThemeProvider>
  );
}

export default App;