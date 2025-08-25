import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  CircularProgress,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Divider,
  Checkbox,
  useMediaQuery,
  useTheme,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  LocationOn as LocationIcon,
  Photo as PhotoIcon,
  Refresh as RefreshIcon,
  Assessment as AssessmentIcon,
  FileDownload as FileDownloadIcon,
  SelectAll as SelectAllIcon,
  ClearAll as ClearAllIcon,
  Delete as DeleteIcon,
  Edit as EditIcon
} from "@mui/icons-material";
import { apiService } from "../services/api";
import { PhotoGallery } from "../components/PhotoGallery";
import { usePersonal } from "../hooks/usePersonal";
import { EstadoSelector } from "../components/EstadoSelector";
import { ExportTools } from "../components/ExportTools";
import { EditAvisoDialog } from "../components/EditAvisoDialog";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";

export const PanelAdmin = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { tecnicos, ayudantes, loading: personalLoading } = usePersonal();
  const [avisos, setAvisos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAviso, setSelectedAviso] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [estadisticas, setEstadisticas] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [selectedAvisos, setSelectedAvisos] = useState([]);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [avisoToDelete, setAvisoToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [avisoToEdit, setAvisoToEdit] = useState(null);
  const [filters, setFilters] = useState({
    tecnico: "",
    estado: "",
    fechaDesde: "",
    fechaHasta: ""
  });

  const cargarAvisos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Frontend: Aplicando filtros:', filters);
      const response = await apiService.listarAvisos(filters);
      setAvisos(response.data || []);
    } catch (err) {
      setError(err.message || "Error al cargar avisos");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    cargarAvisos();
  }, [cargarAvisos]);

  useEffect(() => {
    if (tabValue === 1 && !estadisticas) {
      cargarEstadisticas();
    }
  }, [tabValue, estadisticas]);

  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const aplicarFiltros = useCallback(() => {
    cargarAvisos();
  }, [cargarAvisos]);

  const limpiarFiltros = useCallback(() => {
    setFilters({
      tecnico: "",
      estado: "",
      fechaDesde: "",
      fechaHasta: ""
    });
  }, []);

  const verDetalle = useCallback(async (aviso) => {
    setDetailLoading(true);
    setDialogOpen(true);
    try {
      const response = await apiService.obtenerAviso(aviso.id);
      setSelectedAviso(response.data);
    } catch (err) {
      setError(err.message || "Error al cargar detalles del aviso");
      setSelectedAviso(aviso); // Fallback a datos básicos
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const cargarEstadisticas = useCallback(async () => {
    try {
      setStatsLoading(true);
      const response = await apiService.obtenerEstadisticas();
      setEstadisticas(response.data);
    } catch (err) {
      setError(err.message || "Error al cargar estadísticas");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const handleEstadoChange = async (avisoId, nuevoEstado) => {
    try {
      await apiService.actualizarEstadoAviso(avisoId, nuevoEstado);
      
      // Actualizar la lista local
      setAvisos(prev => prev.map(aviso => 
        aviso.id === avisoId 
          ? { ...aviso, estado: nuevoEstado }
          : aviso
      ));
      
      // Si el aviso seleccionado es el que se actualizó, actualizar también
      if (selectedAviso && selectedAviso.id === avisoId) {
        setSelectedAviso(prev => ({ ...prev, estado: nuevoEstado }));
      }
      
      // Actualizar avisos seleccionados
      setSelectedAvisos(prev => prev.map(aviso => 
        aviso.id === avisoId 
          ? { ...aviso, estado: nuevoEstado }
          : aviso
      ));
      
      // Recargar estadísticas si están cargadas
      if (estadisticas) {
        cargarEstadisticas();
      }
      
    } catch (err) {
      throw new Error(err.message || "Error al actualizar estado");
    }
  };

  // Funciones de selección múltiple
  const handleSelectAviso = (aviso) => {
    setSelectedAvisos(prev => {
      const isSelected = prev.some(a => a.id === aviso.id);
      if (isSelected) {
        return prev.filter(a => a.id !== aviso.id);
      } else {
        return [...prev, aviso];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedAvisos.length === avisos.length) {
      setSelectedAvisos([]);
    } else {
      setSelectedAvisos([...avisos]);
    }
  };

  const isAvisoSelected = (avisoId) => {
    return selectedAvisos.some(a => a.id === avisoId);
  };

  const handleExportDialogOpen = () => {
    setExportDialogOpen(true);
  };

  const handleExportDialogClose = () => {
    setExportDialogOpen(false);
  };

  const handleDeleteClick = useCallback((aviso) => {
    setAvisoToDelete(aviso);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!avisoToDelete) return;

    try {
      setDeleteLoading(true);
      await apiService.eliminarAviso(avisoToDelete.id);
      
      // Actualizar la lista local
      setAvisos(prev => prev.filter(aviso => aviso.id !== avisoToDelete.id));
      
      // Limpiar selecciones si el aviso eliminado estaba seleccionado
      setSelectedAvisos(prev => prev.filter(id => id !== avisoToDelete.id));
      
      // Cerrar dialog
      setDeleteDialogOpen(false);
      setAvisoToDelete(null);
      
      // Recargar estadísticas si estamos en esa pestaña
      if (tabValue === 1) {
        cargarEstadisticas();
      }
      
    } catch (error) {
      console.error('Error eliminando aviso:', error);
      setError(error.message || 'Error al eliminar el aviso');
    } finally {
      setDeleteLoading(false);
    }
  }, [avisoToDelete, tabValue, cargarEstadisticas]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setAvisoToDelete(null);
  }, []);

  const handleEditClick = useCallback((aviso) => {
    setAvisoToEdit(aviso);
    setEditDialogOpen(true);
  }, []);

  const handleEditClose = useCallback(() => {
    setEditDialogOpen(false);
    setAvisoToEdit(null);
  }, []);

  const handleAvisoUpdated = useCallback((updatedAviso) => {
    // Actualizar la lista local
    setAvisos(prev => prev.map(aviso => 
      aviso.id === updatedAviso.id ? updatedAviso : aviso
    ));
    
    // Si el aviso seleccionado es el que se actualizó, actualizar también
    if (selectedAviso && selectedAviso.id === updatedAviso.id) {
      setSelectedAviso(updatedAviso);
    }
  }, [selectedAviso]);

  const formatearFecha = (fecha) => {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString("es-CL");
  };

  const getEstadoColor = (estado) => {
    const colores = {
      pendiente: "warning",
      en_proceso: "info", 
      completado: "success",
      revisado: "primary"
    };
    return colores[estado] || "default";
  };

  return (
    <Box sx={{ py: 4, px: 3, width: '100%', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h4" component="h1">
          Panel Administrativo
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          {tabValue === 0 && (
            <>
              <Button
                variant="outlined"
                startIcon={selectedAvisos.length === avisos.length ? <ClearAllIcon /> : <SelectAllIcon />}
                onClick={handleSelectAll}
                disabled={loading || avisos.length === 0}
              >
                {selectedAvisos.length === avisos.length ? 'Deseleccionar' : 'Seleccionar'} Todo
              </Button>
              
              <Button
                variant="contained"
                startIcon={<FileDownloadIcon />}
                onClick={handleExportDialogOpen}
                disabled={selectedAvisos.length === 0}
                color="success"
              >
                Exportar ({selectedAvisos.length})
              </Button>
            </>
          )}
          
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => {
              if (tabValue === 0) {
                cargarAvisos();
                setSelectedAvisos([]);
              } else {
                cargarEstadisticas();
              }
            }}
            disabled={loading || statsLoading}
          >
            Actualizar
          </Button>
        </Box>
      </Box>

      {/* Pestañas */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Avisos" />
          <Tab label="Estadísticas" icon={<AssessmentIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* Mensajes de estado */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Contenido por pestañas */}
      {tabValue === 0 && (
        <>
          {/* Filtros */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Filtros
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel>Técnico</InputLabel>
                    <Select
                      name="tecnico"
                      value={filters.tecnico}
                      label="Técnico"
                      onChange={handleFilterChange}
                    >
                      <MenuItem value="">Todos</MenuItem>
                      {tecnicos.map((tecnico) => (
                        <MenuItem key={tecnico} value={tecnico}>
                          {tecnico}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel>Estado</InputLabel>
                    <Select
                      name="estado"
                      value={filters.estado}
                      label="Estado"
                      onChange={handleFilterChange}
                    >
                      <MenuItem value="">Todos</MenuItem>
                      <MenuItem value="pendiente">Pendiente</MenuItem>
                      <MenuItem value="en_proceso">En Proceso</MenuItem>
                      <MenuItem value="completado">Completado</MenuItem>
                      <MenuItem value="revisado">Revisado</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    label="Fecha desde"
                    name="fechaDesde"
                    type="date"
                    value={filters.fechaDesde}
                    onChange={handleFilterChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    label="Fecha hasta"
                    name="fechaHasta"
                    type="date"
                    value={filters.fechaHasta}
                    onChange={handleFilterChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid size={12}>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button variant="contained" onClick={aplicarFiltros}>
                      Aplicar Filtros
                    </Button>
                    <Button variant="outlined" onClick={limpiarFiltros}>
                      Limpiar
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Loading */}
          {loading && (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          )}

          {/* Tabla de avisos */}
          {!loading && (
            <Card sx={{ width: '100%', mx: 0 }}>
              <CardContent sx={{ width: '100%', p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Avisos ({avisos.length})
                </Typography>
                
                {/* Versión escritorio */}
                {!isMobile ? (
                  <TableContainer 
                    component={Paper} 
                    sx={{ 
                      width: '100%',
                      '& .MuiTable-root': {
                        width: '100%',
                        minWidth: 1000
                      },
                      '& .MuiTableCell-root': {
                        fontSize: '0.875rem',
                        padding: '9px 8px'
                      },
                      '& .MuiTableHead-root .MuiTableCell-root': {
                        fontWeight: 600,
                        backgroundColor: 'var(--md-sys-color-surface-container-high)'
                      }
                    }}
                  >
                    <Table stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell padding="checkbox" sx={{width: { xs: '10%', md: '3%' }}}>
                            <Checkbox
                              indeterminate={selectedAvisos.length > 0 && selectedAvisos.length < avisos.length}
                              checked={avisos.length > 0 && selectedAvisos.length === avisos.length}
                              onChange={handleSelectAll}
                            />
                          </TableCell>
                          <TableCell sx={{width: { xs: 'auto', md: '12%' }}}>Aviso</TableCell>
                          <TableCell sx={{width: { xs: 'auto', md: '15%' }}}>Fecha Inicio</TableCell>
                          <TableCell sx={{width: { xs: 'auto', md: '20%' }}}>Técnico</TableCell>
                          <TableCell sx={{width: { xs: 'auto', md: '20%' }}}>Ayudante</TableCell>
                          <TableCell sx={{width: { xs: 'auto', md: '12%' }}}>Estado</TableCell>
                          <TableCell align="center" sx={{width: { xs: 'auto', md: '5%' }}}>GPS</TableCell>
                          <TableCell align="center" sx={{width: { xs: 'auto', md: '5%' }}}>Fotos</TableCell>
                          <TableCell align="center" sx={{width: { xs: 'auto', md: '8%' }}}>Acciones</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {avisos.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={9} align="center">
                              <Typography variant="body1" color="text.secondary">
                                No se encontraron avisos
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ) : (
                          avisos.map((aviso) => (
                            <TableRow 
                              key={aviso.id}
                              selected={isAvisoSelected(aviso.id)}
                              sx={{ cursor: 'pointer' }}
                              hover
                            >
                              <TableCell padding="checkbox">
                                <Checkbox
                                  checked={isAvisoSelected(aviso.id)}
                                  onChange={() => handleSelectAviso(aviso)}
                                />
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" color="primary" fontWeight="bold">
                                  {aviso.aviso}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {formatearFecha(aviso.fecha_inicio)}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {aviso.tecnico}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {aviso.ayudante}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <EstadoSelector
                                  currentEstado={aviso.estado || 'pendiente'}
                                  avisoId={aviso.id}
                                  avisoNumero={aviso.aviso}
                                  onEstadoChange={handleEstadoChange}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell align="center">
                                {aviso.latitud && aviso.longitud ? (
                                  <LocationIcon color="success" fontSize="small" />
                                ) : (
                                  "-"
                                )}
                              </TableCell>
                              <TableCell align="center">
                                <PhotoIcon color="action" fontSize="small" />
                              </TableCell>
                              <TableCell align="center">
                                <Box>
                                  <IconButton
                                    color="primary"
                                    onClick={() => verDetalle(aviso)}
                                    size="small"
                                    title="Ver detalles"
                                  >
                                    <VisibilityIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    color="secondary"
                                    onClick={() => handleEditClick(aviso)}
                                    size="small"
                                    title="Editar aviso"
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    color="error"
                                    onClick={() => handleDeleteClick(aviso)}
                                    size="small"
                                    title="Eliminar aviso"
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  /* Versión móvil - Lista de tarjetas */
                  avisos.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        No se encontraron avisos
                      </Typography>
                    </Box>
                  ) : (
                    <List sx={{ width: '100%' }}>
                      {avisos.map((aviso) => (
                        <Card 
                          key={aviso.id} 
                          sx={{ 
                            mb: 2, 
                            backgroundColor: isAvisoSelected(aviso.id) ? 'action.selected' : 'background.paper'
                          }}
                        >
                          <CardContent sx={{ pb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                              <Checkbox
                                checked={isAvisoSelected(aviso.id)}
                                onChange={() => handleSelectAviso(aviso)}
                                sx={{ p: 0, mr: 1, mt: 0.5 }}
                              />
                              <Box sx={{ flexGrow: 1 }}>
                                <Typography 
                                  variant="h6" 
                                  sx={{ 
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    color: 'primary.main',
                                    mb: 0.5
                                  }}
                                >
                                  {aviso.aviso}
                                </Typography>
                                
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                  {formatearFecha(aviso.fecha_inicio)}
                                </Typography>
                                
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                  <Chip 
                                    label={`T: ${aviso.tecnico}`} 
                                    size="small" 
                                    variant="outlined"
                                    sx={{ fontSize: '0.75rem' }}
                                  />
                                  <Chip 
                                    label={`A: ${aviso.ayudante}`} 
                                    size="small" 
                                    variant="outlined"
                                    sx={{ fontSize: '0.75rem' }}
                                  />
                                </Box>
                                
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                  <EstadoSelector
                                    currentEstado={aviso.estado || 'pendiente'}
                                    avisoId={aviso.id}
                                    avisoNumero={aviso.aviso}
                                    onEstadoChange={handleEstadoChange}
                                    size="small"
                                  />
                                  {aviso.latitud && aviso.longitud && (
                                    <LocationIcon color="success" fontSize="small" />
                                  )}
                                  <PhotoIcon color="action" fontSize="small" />
                                </Box>
                              </Box>
                            </Box>
                            
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, mt: 1 }}>
                              <IconButton
                                color="primary"
                                onClick={() => verDetalle(aviso)}
                                size="small"
                                title="Ver detalles"
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                color="secondary"
                                onClick={() => handleEditClick(aviso)}
                                size="small"
                                title="Editar aviso"
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                color="error"
                                onClick={() => handleDeleteClick(aviso)}
                                size="small"
                                title="Eliminar aviso"
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </List>
                  )
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Pestaña Estadísticas */}
      {tabValue === 1 && (
        <>
          {statsLoading && (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          )}
          
          {!statsLoading && estadisticas && (
            <Grid container spacing={3}>
              {/* Resumen */}
              <Grid size={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Resumen General
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 6, md: 3 }}>
                        <Box sx={{ textAlign: 'center', p: 2 }}>
                          <Typography variant="h4" color="primary">
                            {estadisticas.resumen.total_avisos}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total Avisos
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 6, md: 3 }}>
                        <Box sx={{ textAlign: 'center', p: 2 }}>
                          <Typography variant="h4" color="success.main">
                            {estadisticas.resumen.total_fotos}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total Fotos
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Estados */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Avisos por Estado
                    </Typography>
                    {estadisticas.avisos_por_estado.map((item) => (
                      <Box key={item.estado} sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Chip label={item.estado || 'Sin estado'} size="small" />
                        </Box>
                        <Typography fontWeight="bold">{item.count}</Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* Técnicos */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Avisos por Técnico
                    </Typography>
                    {estadisticas.avisos_por_tecnico.map((item) => (
                      <Box key={item.tecnico} sx={{ mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>{item.tecnico}</Typography>
                        <Typography fontWeight="bold">{item.count}</Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* GPS Stats */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Geolocalización
                    </Typography>
                    {estadisticas.gps_stats.map((item) => (
                      <Box key={item.categoria} sx={{ mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>{item.categoria}</Typography>
                        <Typography fontWeight="bold">{item.count}</Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* Fotos por Tipo */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Fotos por Tipo
                    </Typography>
                    {estadisticas.fotos_por_tipo.map((item) => (
                      <Box key={item.tipo} sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Chip label={item.tipo} size="small" />
                        </Box>
                        <Typography fontWeight="bold">{item.count}</Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </>
      )}

      {/* Dialog de detalle mejorado */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { height: '80vh' }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6">
              Detalle del Aviso: {selectedAviso?.aviso}
            </Typography>
            {selectedAviso && (
              <Box sx={{ mt: 1 }}>
                <EstadoSelector
                  currentEstado={selectedAviso.estado || 'pendiente'}
                  avisoId={selectedAviso.id}
                  avisoNumero={selectedAviso.aviso}
                  onEstadoChange={handleEstadoChange}
                />
              </Box>
            )}
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ p: 0 }}>
          {detailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : selectedAviso && (
            <Box>
              <Tabs value={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tab label="Información" />
                <Tab 
                  label={`Fotos (${selectedAviso.total_fotos || 0})`} 
                  icon={<PhotoIcon />} 
                  iconPosition="start" 
                />
              </Tabs>

              <Box sx={{ p: 3 }}>
                {/* Información del Aviso */}
                <Grid container spacing={3}>
                  {/* Información básica */}
                  <Grid size={12}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Información General
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Fecha y Hora de Inicio:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {formatearFecha(selectedAviso.fecha_inicio)}
                    </Typography>
                  </Grid>
                  
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Hora de Término:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedAviso.hora_termino}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Despachador:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedAviso.despachador}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Técnico:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedAviso.tecnico}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Ayudante:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedAviso.ayudante}
                    </Typography>
                  </Grid>

                  {selectedAviso.atendido_por && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Atendido por:
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {selectedAviso.atendido_por}
                      </Typography>
                    </Grid>
                  )}

                  {selectedAviso.direccion && (
                    <Grid size={12}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Dirección:
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {selectedAviso.direccion}
                      </Typography>
                    </Grid>
                  )}

                  {selectedAviso.latitud && selectedAviso.longitud && (
                    <Grid size={12}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Coordenadas GPS:
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <LocationIcon fontSize="small" color="success" sx={{ mr: 1 }} />
                        <Typography variant="body1" component="span">
                          Lat: {selectedAviso.latitud}, Lng: {selectedAviso.longitud}
                        </Typography>
                        {selectedAviso.geolocalizacion_fuente && (
                          <Chip 
                            label={`Fuente: ${selectedAviso.geolocalizacion_fuente}`} 
                            size="small" 
                            sx={{ ml: 1 }} 
                          />
                        )}
                      </Box>
                    </Grid>
                  )}

                  {/* Trabajo realizado */}
                  <Grid size={12}>
                    <Typography variant="h6" sx={{ mb: 2, mt: 2 }}>
                      Trabajo Realizado
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                  </Grid>

                  <Grid size={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Materiales utilizados:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedAviso.materiales}
                    </Typography>
                  </Grid>

                  <Grid size={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Descripción del trabajo:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {selectedAviso.trabajo}
                    </Typography>
                  </Grid>

                  {/* Galería de fotos */}
                  {selectedAviso.fotos && (
                    <Grid size={12}>
                      <Typography variant="h6" sx={{ mb: 2, mt: 2 }}>
                        Evidencia Fotográfica
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      <PhotoGallery
                        avisoId={selectedAviso.id}
                        fotos={selectedAviso.fotos}
                      />
                    </Grid>
                  )}

                  {/* Información del sistema */}
                  <Grid size={12}>
                    <Typography variant="h6" sx={{ mb: 2, mt: 2 }}>
                      Información del Sistema
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Creado:
                    </Typography>
                    <Typography variant="body2">
                      {formatearFecha(selectedAviso.created_at)}
                    </Typography>
                  </Grid>

                  {selectedAviso.updated_at && selectedAviso.updated_at !== selectedAviso.created_at && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Última actualización:
                      </Typography>
                      <Typography variant="body2">
                        {formatearFecha(selectedAviso.updated_at)}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de exportación */}
      <ExportTools
        selectedAvisos={selectedAvisos}
        open={exportDialogOpen}
        onClose={handleExportDialogClose}
      />

      {/* Dialog de confirmación de eliminación */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        avisoData={avisoToDelete}
        isLoading={deleteLoading}
      />

      {/* Dialog de edición de aviso */}
      <EditAvisoDialog
        open={editDialogOpen}
        onClose={handleEditClose}
        aviso={avisoToEdit}
        onAvisoUpdated={handleAvisoUpdated}
      />
    </Box>
  );
};