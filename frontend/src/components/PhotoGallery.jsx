import React, { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Chip,
  IconButton,
  Tooltip
} from "@mui/material";
import {
  Download as DownloadIcon,
  Close as CloseIcon,
  ZoomIn as ZoomInIcon,
  Info as InfoIcon
} from "@mui/icons-material";
import { apiService } from "../services/api";

const TIPO_LABELS = {
  fachada: "Fachada",
  trabajo: "Trabajo",
  poste: "Poste", 
  otras: "Otras"
};

const TIPO_COLORS = {
  fachada: "primary",
  trabajo: "success",
  poste: "warning",
  otras: "info"
};

export const PhotoGallery = ({ avisoId, fotos = {}, onPhotoDownload }) => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handlePhotoClick = (foto, tipo) => {
    setSelectedPhoto({ ...foto, tipo });
    setDialogOpen(true);
  };

  const handleDownload = (foto, tipo) => {
    if (onPhotoDownload) {
      onPhotoDownload(foto, tipo);
    } else {
      apiService.descargarFoto(avisoId, tipo, foto.archivo);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-CL');
  };

  const renderPhotoCard = (foto, tipo) => (
    <Grid item xs={12} sm={6} md={4} key={foto.id}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="200"
            image={apiService.getPhotoUrl(avisoId, tipo, foto.archivo)}
            alt={foto.archivo_original}
            sx={{ cursor: 'pointer', objectFit: 'cover' }}
            onClick={() => handlePhotoClick(foto, tipo)}
          />
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              display: 'flex',
              gap: 1
            }}
          >
            <Tooltip title="Ver imagen completa">
              <IconButton
                size="small"
                sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
                onClick={() => handlePhotoClick(foto, tipo)}
              >
                <ZoomInIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Descargar">
              <IconButton
                size="small"
                sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
                onClick={() => handleDownload(foto, tipo)}
              >
                <DownloadIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        
        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Chip
              label={TIPO_LABELS[tipo]}
              color={TIPO_COLORS[tipo]}
              size="small"
            />
            {foto.tiene_gps && (
              <Chip
                label="GPS"
                color="success"
                size="small"
                variant="outlined"
              />
            )}
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.80rem' }}>
            {foto.archivo_original}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
            {formatFileSize(foto.tamaño_bytes)} • {formatDate(foto.uploaded_at)}
          </Typography>
        </CardContent>

        <CardActions sx={{ pt: 0 }}>
          <Button
            size="small"
            startIcon={<DownloadIcon />}
            onClick={() => handleDownload(foto, tipo)}
          >
            Descargar
          </Button>
        </CardActions>
      </Card>
    </Grid>
  );

  const renderPhotoSection = (tipo, fotosArray) => {
    if (!fotosArray || fotosArray.length === 0) return null;

    return (
      <Box key={tipo} sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography variant="h6" sx={{ fontSize: '0.90rem', fontWeight: 600 }}>
            {TIPO_LABELS[tipo]}
          </Typography>
          <Chip
            label={`${fotosArray.length} foto${fotosArray.length !== 1 ? 's' : ''}`}
            color={TIPO_COLORS[tipo]}
            size="small"
          />
        </Box>
        
        <Grid container spacing={2}>
          {fotosArray.map(foto => renderPhotoCard(foto, tipo))}
        </Grid>
      </Box>
    );
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontSize: '0.90rem', fontWeight: 600, mb: 3 }}>
        Galería de Fotos
      </Typography>

      {Object.entries(fotos).map(([tipo, fotosArray]) => 
        renderPhotoSection(tipo, fotosArray)
      )}

      {/* Modal para ver foto completa */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedPhoto && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6">
                  {selectedPhoto.archivo_original}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Chip
                    label={TIPO_LABELS[selectedPhoto.tipo]}
                    color={TIPO_COLORS[selectedPhoto.tipo]}
                    size="small"
                  />
                  {selectedPhoto.tiene_gps && (
                    <Chip
                      label="Con GPS"
                      color="success"
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Box>
              </Box>
              <IconButton onClick={() => setDialogOpen(false)}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            
            <DialogContent>
              <Box sx={{ textAlign: 'center', mb: 2 }}>
                <img
                  src={apiService.getPhotoUrl(avisoId, selectedPhoto.tipo, selectedPhoto.archivo)}
                  alt={selectedPhoto.archivo_original}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    objectFit: 'contain'
                  }}
                />
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, fontSize: '0.80rem' }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Tamaño:</strong> {formatFileSize(selectedPhoto.tamaño_bytes)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Subida:</strong> {formatDate(selectedPhoto.uploaded_at)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Archivo:</strong> {selectedPhoto.archivo}
                </Typography>
              </Box>
            </DialogContent>
            
            <DialogActions>
              <Button
                startIcon={<DownloadIcon />}
                onClick={() => handleDownload(selectedPhoto, selectedPhoto.tipo)}
              >
                Descargar
              </Button>
              <Button onClick={() => setDialogOpen(false)}>
                Cerrar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};