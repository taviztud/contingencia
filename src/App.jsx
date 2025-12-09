import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { CircularProgress, Box } from '@mui/material';
import theme from './theme';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';

// Lazy loading for pages
const FormularioAviso = lazy(() => import('./pages/FormularioAviso').then(module => ({ default: module.FormularioAviso })));
const PanelAdmin = lazy(() => import('./pages/PanelAdmin').then(module => ({ default: module.PanelAdmin })));

function PageLoader() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
      <CircularProgress />
    </Box>
  );
}

function ProtectedRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && role !== requiredRole && role !== 'admin') {
    // Allow admin to access everything, or strict check
    // For now, if role doesn't match and not admin, redirect or show unauthorized
    // Assuming 'tecnico' is the only other role
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />

        <Route element={<MainLayout />}>
          {/* Root route: Redirect based on role or show generic dashboard */}
          {/* For this app, Technician sees Formulario, Admin sees Panel */}
          <Route path="/" element={
            user ? (
              // Simple role based routing
              // Creating a wrapper component to decide
              <RoleBasedRedirect />
            ) : <Navigate to="/login" />
          } />

          <Route path="/nuevo-aviso" element={
            <ProtectedRoute>
              <FormularioAviso />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <PanelAdmin />
            </ProtectedRoute>
          } />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}

function RoleBasedRedirect() {
  const { role } = useAuth();
  if (role === 'admin') return <PanelAdmin />;
  return <FormularioAviso />;
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;