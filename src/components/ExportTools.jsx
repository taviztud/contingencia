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
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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
      // Prepare data
      const dataToExport = selectedAvisos.map(aviso => ({
        ID: aviso.id,
        Aviso: aviso.aviso,
        'Fecha Inicio': aviso.fecha_inicio,
        'Hora Termino': aviso.hora_termino,
        Tecnico: aviso.tecnico,
        Ayudante: aviso.ayudante,
        Estado: aviso.estado,
        Direccion: aviso.direccion,
        Materiales: aviso.materiales,
        Trabajo: aviso.trabajo,
        'Latitud': aviso.latitud,
        'Longitud': aviso.longitud,
        'Fotos Count': aviso.fotos?.length || 0
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      XLSX.utils.book_append_sheet(wb, ws, "Avisos");

      const fileName = `Avisos_Export_${new Date().toISOString().slice(0, 10)}.xlsx`;
      XLSX.writeFile(wb, fileName);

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
      const doc = new jsPDF();

      // Title
      doc.setFontSize(18);
      doc.text(`Reporte de Aviso: ${aviso.aviso}`, 14, 22);

      doc.setFontSize(12);
      doc.text(`Fecha: ${new Date(aviso.fecha_inicio).toLocaleDateString()}`, 14, 32);
      doc.text(`Técnico: ${aviso.tecnico}`, 14, 40);
      doc.text(`Estado: ${aviso.estado || 'pendiente'}`, 14, 48);

      // Details table
      const bodyData = [
        ['Ayudante', aviso.ayudante],
        ['Dirección', aviso.direccion || 'N/A'],
        ['Materiales', aviso.materiales || 'N/A'],
        ['Trabajo', aviso.trabajo || 'N/A'],
        ['Coordenadas', aviso.latitud ? `${aviso.latitud}, ${aviso.longitud}` : 'Sin GPS']
      ];

      autoTable(doc, {
        startY: 55,
        head: [['Campo', 'Valor']],
        body: bodyData,
      });

      // Photos section (Links only for now as downloading images to browser for PDF requires CORS/Blob handling)
      // If we had images as base64 or accessible URLs we could embed them.
      // Supabase storage URLs are public if bucket is public, so we might be able to add them.
      // For simplicity, we list them.

      const finalY = (doc).lastAutoTable.finalY || 60;
      doc.text('Fotos Adjuntas:', 14, finalY + 10);

      if (aviso.fotos && aviso.fotos.length > 0) {
        let yPos = finalY + 20;
        aviso.fotos.forEach((foto, index) => {
          // TODO: Fetch image blob and addImage if needed
          // doc.text(`- ${foto.tipo}: ${foto.archivo_original}`, 14, yPos);
          // yPos += 8;

          // Attempt to add link
          // const url = supabase.storage.from('avisos-photos').getPublicUrl(foto.archivo).data.publicUrl;
          // doc.textWithLink(foto.tipo, 14, yPos, { url });
          doc.text(`- ${foto.tipo} (${foto.tamaño_bytes} bytes)`, 14, yPos);
          yPos += 8;
        });
      } else {
        doc.text('Sin fotos adjuntas.', 14, finalY + 20);
      }

      doc.save(`Aviso_${aviso.aviso}.pdf`);

      setSuccess(`PDF generado exitosamente para el aviso ${aviso.aviso}`);
    } catch (err) {
      console.error(err);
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
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <ExcelIcon color="success" />
            Exportación Excel
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Exporta todos los avisos seleccionados en una sola tabla de Excel.
          </Typography>

          <Button
            variant="contained"
            color="success"
            startIcon={loading && exportType === 'excel' ? <CircularProgress size={20} color="inherit" /> : <ExcelIcon />}
            onClick={handleExcelExport}
            disabled={loading || selectedAvisos.length === 0}
            sx={{ mb: 2 }}
          >
            {loading && exportType === 'excel' ? 'Generando Excel...' : `Exportar ${selectedAvisos.length} avisos a Excel`}
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box>
          <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PdfIcon color="error" />
            Exportación PDF Individual
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Genera un PDF individual para cada aviso.
          </Typography>

          {selectedAvisos.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>No hay avisos seleccionados</Typography>
          ) : (
            <List sx={{ maxHeight: 300, overflow: 'auto' }}>
              {selectedAvisos.map((aviso) => (
                <ListItem key={aviso.id} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                  <ListItemIcon><CheckIcon color="primary" /></ListItemIcon>
                  <ListItemText
                    primary={`${aviso.aviso} - ${aviso.estado || 'pendiente'}`}
                    secondary={`${formatearFecha(aviso.fecha_inicio)} • ${aviso.tecnico}`}
                  />
                  <Box sx={{ ml: 2 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={loading && exportType === `pdf-${aviso.id}` ? <CircularProgress size={16} color="inherit" /> : <PdfIcon />}
                      onClick={() => handlePDFExport(aviso)}
                      disabled={loading}
                    >
                      PDF
                    </Button>
                  </Box>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} startIcon={<CloseIcon />} disabled={loading}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};