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
  ZoomIn as ZoomInIcon
} from "@mui/icons-material";
import { supabase } from "../lib/supabase";
import { SUPABASE_STORAGE_BUCKET } from "../constants";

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

// Export as Dialog wrapper if needed by PanelAdmin, or as Component
export const PhotoGalleryDialog = ({ open, onClose, aviso }) => {
  // Collect photos from aviso struct if passed
  // Assuming aviso used in PanelAdmin has joined 'fotos' array
  if (!aviso) return null;

  // Group photos by type
  const groupedPhotos = {};
  if (aviso.fotos) {
    aviso.fotos.forEach(f => {
      if (!groupedPhotos[f.tipo]) groupedPhotos[f.tipo] = [];
      groupedPhotos[f.tipo].push(f);
    });
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>Galería de Fotos: {aviso.aviso}</DialogTitle>
      <DialogContent>
        <PhotoGallery avisoId={aviso.id} fotos={groupedPhotos} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}

export const PhotoGallery = ({ avisoId, fotos = {}, onPhotoDownload }) => {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const getPhotoUrl = (path) => {
    // Assumes bucket is public
    return supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const handlePhotoClick = (foto, tipo) => {
    setSelectedPhoto({ ...foto, tipo, url: getPhotoUrl(foto.archivo) });
    setDialogOpen(true);
  };

  const handleDownload = async (foto) => {
    try {
      const { data, error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).download(foto.archivo);
      if (error) throw error;
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = foto.archivo_original || 'descarga.jpg';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error downloading:', e);
      alert('Error descargando imagen');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderPhotoCard = (foto, tipo) => (
    <Grid item xs={12} sm={6} md={4} key={foto.id || Math.random()}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="200"
            image={getPhotoUrl(foto.archivo)}
            alt={foto.archivo_original}
            sx={{ cursor: 'pointer', objectFit: 'cover' }}
            onClick={() => handlePhotoClick(foto, tipo)}
          />
          <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 1 }}>
            <Tooltip title="Ver"><IconButton size="small" sx={{ bgcolor: 'rgba(255,255,255,0.7)' }} onClick={() => handlePhotoClick(foto, tipo)}><ZoomInIcon /></IconButton></Tooltip>
            <Tooltip title="Descargar"><IconButton size="small" sx={{ bgcolor: 'rgba(255,255,255,0.7)' }} onClick={() => handleDownload(foto)}><DownloadIcon /></IconButton></Tooltip>
          </Box>
        </Box>
        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
          <Typography variant="body2" noWrap>{foto.archivo_original}</Typography>
          <Typography variant="caption">{formatFileSize(foto.tamaño_bytes)}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box>
      {Object.entries(fotos).map(([tipo, list]) => (
        <Box key={tipo} sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ mb: 1, textTransform: 'capitalize' }}>
            {TIPO_LABELS[tipo] || tipo} ({list.length})
          </Typography>
          <Grid container spacing={2}>
            {list.map(f => renderPhotoCard(f, tipo))}
          </Grid>
        </Box>
      ))}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="lg">
        <DialogContent sx={{ textAlign: 'center' }}>
          {selectedPhoto && <img src={selectedPhoto.url} alt="Full" style={{ maxHeight: '80vh', maxWidth: '100%' }} />}
        </DialogContent>
        <DialogActions>
          {selectedPhoto && <Button startIcon={<DownloadIcon />} onClick={() => handleDownload(selectedPhoto)}>Descargar</Button>}
          <Button onClick={() => setDialogOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};