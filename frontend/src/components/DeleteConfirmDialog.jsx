import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert
} from '@mui/material';
import {
  Warning as WarningIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';

const DeleteConfirmDialog = ({ open, onClose, onConfirm, avisoData, isLoading }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <WarningIcon color="warning" />
        Confirmar Eliminación
      </DialogTitle>
      
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Esta acción no se puede deshacer
        </Alert>
        
        <Typography variant="body1" sx={{ mb: 2 }}>
          ¿Estás seguro de que deseas eliminar el siguiente aviso?
        </Typography>
        
        {avisoData && (
          <Box sx={{ 
            backgroundColor: 'var(--md-sys-color-surface-container)', 
            p: 2, 
            borderRadius: 1,
            border: '1px solid',
            borderColor: 'var(--md-outline)'
          }}>
            <Typography variant="subtitle2" color="text.secondary">
              Aviso:
            </Typography>
            <Typography variant="h6" sx={{ mb: 1 }}>
              {avisoData.aviso}
            </Typography>
            
            <Typography variant="subtitle2" color="text.secondary">
              Técnico:
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {avisoData.tecnico}
            </Typography>
            
            <Typography variant="subtitle2" color="text.secondary">
              Fecha:
            </Typography>
            <Typography variant="body1">
              {new Date(avisoData.fecha_inicio).toLocaleDateString('es-CL', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Typography>
          </Box>
        )}
        
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Se eliminarán:
        </Typography>
        <Box component="ul" sx={{ mt: 1, pl: 2 }}>
          <Typography component="li" variant="body2">
            El registro del aviso de la base de datos
          </Typography>
          <Typography component="li" variant="body2">
            Todas las fotos asociadas al aviso
          </Typography>
          <Typography component="li" variant="body2">
            Los archivos físicos del servidor
          </Typography>
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button 
          onClick={onClose} 
          disabled={isLoading}
          color="inherit"
        >
          Cancelar
        </Button>
        <Button 
          onClick={onConfirm}
          variant="contained"
          color="error"
          disabled={isLoading}
          startIcon={<DeleteIcon />}
        >
          {isLoading ? 'Eliminando...' : 'Eliminar Aviso'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmDialog;