import React, { useState } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Chip,
  Alert,
  CircularProgress
} from "@mui/material";
import {
  Edit as EditIcon,
  Check as CheckIcon,
  Cancel as CancelIcon
} from "@mui/icons-material";

const ESTADOS = [
  { value: 'pendiente', label: 'Pendiente', color: 'warning' },
  { value: 'en_proceso', label: 'En Proceso', color: 'info' },
  { value: 'completado', label: 'Completado', color: 'success' },
  { value: 'revisado', label: 'Revisado', color: 'primary' }
];

const getEstadoConfig = (estado) => {
  return ESTADOS.find(e => e.value === estado) || ESTADOS[0];
};

export const EstadoSelector = ({ 
  currentEstado, 
  avisoId, 
  avisoNumero,
  onEstadoChange, 
  disabled = false,
  size = "medium"
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEstado, setSelectedEstado] = useState(currentEstado);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const currentConfig = getEstadoConfig(currentEstado);
  const selectedConfig = getEstadoConfig(selectedEstado);

  const handleOpenDialog = () => {
    setSelectedEstado(currentEstado);
    setError(null);
    setDialogOpen(true);
  };

  const handleConfirm = async () => {
    if (selectedEstado === currentEstado) {
      setDialogOpen(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onEstadoChange(avisoId, selectedEstado);
      setDialogOpen(false);
    } catch (err) {
      setError(err.message || 'Error al actualizar el estado');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSelectedEstado(currentEstado);
    setError(null);
    setDialogOpen(false);
  };

  return (
    <>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
        <Chip
          label={currentConfig.label}
          color={currentConfig.color}
          size={size === "small" ? "small" : "medium"}
        />
        {!disabled && (
          <Button
            size="small"
            startIcon={<EditIcon />}
            onClick={handleOpenDialog}
            variant="outlined"
            sx={{ minWidth: 'auto', px: 1 }}
          >
            Cambiar
          </Button>
        )}
      </Box>

      <Dialog open={dialogOpen} onClose={handleCancel} maxWidth="sm" fullWidth>
        <DialogTitle>
          Cambiar Estado del Aviso
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Aviso: <strong>{avisoNumero}</strong>
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Estado actual:
              </Typography>
              <Chip label={currentConfig.label} color={currentConfig.color} size="small" />
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <FormControl fullWidth>
            <InputLabel>Nuevo Estado</InputLabel>
            <Select
              value={selectedEstado}
              label="Nuevo Estado"
              onChange={(e) => setSelectedEstado(e.target.value)}
              disabled={loading}
            >
              {ESTADOS.map((estado) => (
                <MenuItem key={estado.value} value={estado.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={estado.label}
                      color={estado.color}
                      size="small"
                    />
                    {estado.value === currentEstado && (
                      <Typography variant="caption" color="text.secondary">
                        (Actual)
                      </Typography>
                    )}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {selectedEstado !== currentEstado && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
              <Typography variant="body2" color="primary.dark">
                <strong>Cambio:</strong> {currentConfig.label} → {selectedConfig.label}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button 
            onClick={handleCancel} 
            disabled={loading}
            startIcon={<CancelIcon />}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            variant="contained"
            disabled={loading || selectedEstado === currentEstado}
            startIcon={loading ? <CircularProgress size={20} /> : <CheckIcon />}
          >
            {loading ? 'Actualizando...' : 'Confirmar Cambio'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};