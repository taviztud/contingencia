import React from "react";
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box 
} from "@mui/material";
import { 
  Assignment as AssignmentIcon,
  Dashboard as DashboardIcon,
  Logout as LogoutIcon
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <AppBar position="static" sx={{ mb: 0 }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Sistema Contingencia
        </Typography>
        
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            color="inherit"
            startIcon={<AssignmentIcon />}
            onClick={() => navigate("/")}
            variant={location.pathname === "/" ? "outlined" : "text"}
          >
            Nuevo Aviso
          </Button>
          
          {isAuthenticated && isAdmin() && (
            <Button
              color="inherit"
              startIcon={<DashboardIcon />}
              onClick={() => navigate("/admin")}
              variant={location.pathname === "/admin" ? "outlined" : "text"}
            >
              Panel Admin
            </Button>
          )}

          {isAuthenticated && (
            <>
              <Typography variant="body2" sx={{ mx: 1, opacity: 0.8 }}>
                {user?.username}
              </Typography>
              <Button
                color="inherit"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                size="small"
              >
                Salir
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};