import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip
} from "@mui/material";
import {
  FileDownload as FileDownloadIcon,
  TableChart as ExcelIcon,
  PictureAsPdf as PdfIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from "@mui/icons-material";
import { apiService } from "../services/api";

export const ExportTools = ({ 
  selectedAvisos = [], 
  onClose, 
  open = false 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [exportType, setExportType] = useState(null);

  const handleExcelExport = async () => {
    if (selectedAvisos.length === 0) {
      setError('No hay avisos seleccionados para exportar');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setExportType('excel');

    try {
      const avisoIds = selectedAvisos.map(aviso => aviso.id);
      await apiService.exportarExcel(avisoIds);
      setSuccess(`Excel generado exitosamente con ${selectedAvisos.length} avisos`);
    } catch (err) {
      setError(err.message || 'Error al generar el archivo Excel');
    } finally {
      setLoading(false);
      setExportType(null);
    }
  };

  const handlePDFExport = async (aviso) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    setExportType(`pdf-${aviso.id}`);

    try {
      await apiService.exportarPDF(aviso.id);
      setSuccess(`PDF generado exitosamente para el aviso ${aviso.aviso}`);
    } catch (err) {
      setError(err.message || 'Error al generar el archivo PDF');
    } finally {
      setLoading(false);
      setExportType(null);
    }
  };

  const handleClose = () => {
    setError(null);
    setSuccess(null);
    setExportType(null);
    onClose();
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleDateString("es-CL");
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '60vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FileDownloadIcon />
          <Typography variant="h6">
            Exportar Avisos ({selectedAvisos.length} seleccionados)
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {/* Mensajes de estado */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {/* Exportación Excel */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <ExcelIcon color="success" />
            Exportación Excel
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Exporta todos los avisos seleccionados en una sola tabla de Excel con toda la información.
          </Typography>
          
          <Button
            variant="contained"
            color="success"
            startIcon={
              loading && exportType === 'excel' ? 
                <CircularProgress size={20} color="inherit" /> : 
                <ExcelIcon />
            }
            onClick={handleExcelExport}
            disabled={loading || selectedAvisos.length === 0}
            sx={{ mb: 2 }}
          >
            {loading && exportType === 'excel' ? 
              'Generando Excel...' : 
              `Exportar ${selectedAvisos.length} avisos a Excel`
            }
          </Button>

          {selectedAvisos.length === 0 && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Selecciona al menos un aviso para exportar
            </Typography>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Exportación PDF Individual */}
        <Box>
          <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PdfIcon color="error" />
            Exportación PDF Individual
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Cada aviso se exporta como un PDF individual con toda su información y fotos.
          </Typography>

          {selectedAvisos.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              No hay avisos seleccionados
            </Typography>
          ) : (
            <List sx={{ maxHeight: 300, overflow: 'auto' }}>
              {selectedAvisos.map((aviso) => (
                <ListItem
                  key={aviso.id}
                  sx={{ 
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    mb: 1
                  }}
                >
                  <ListItemIcon>
                    <CheckIcon color="primary" />
                  </ListItemIcon>
                  
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2">
                          {aviso.aviso}
                        </Typography>
                        <Chip 
                          label={aviso.estado || 'pendiente'} 
                          size="small"
                          color="primary"
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {formatearFecha(aviso.fecha_inicio)} • {aviso.tecnico} • {aviso.despachador}
                        </Typography>
                      </Box>
                    }
                  />
                  
                  <Box sx={{ ml: 2 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={
                        loading && exportType === `pdf-${aviso.id}` ? 
                          <CircularProgress size={16} color="inherit" /> : 
                          <PdfIcon />
                      }
                      onClick={() => handlePDFExport(aviso)}
                      disabled={loading}
                    >
                      {loading && exportType === `pdf-${aviso.id}` ? 
                        'Generando...' : 
                        'PDF'
                      }
                    </Button>
                  </Box>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button 
          onClick={handleClose}
          startIcon={<CloseIcon />}
          disabled={loading}
        >
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};