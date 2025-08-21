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
  Dashboard as DashboardIcon 
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";

export const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="static" sx={{ mb: 0 }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Sistema Contingencia
        </Typography>
        
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            color="inherit"
            startIcon={<AssignmentIcon />}
            onClick={() => navigate("/")}
            variant={location.pathname === "/" ? "outlined" : "text"}
          >
            Nuevo Aviso
          </Button>
          
          <Button
            color="inherit"
            startIcon={<DashboardIcon />}
            onClick={() => navigate("/admin")}
            variant={location.pathname === "/admin" ? "outlined" : "text"}
          >
            Panel Admin
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};