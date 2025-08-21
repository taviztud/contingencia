import React, { useState, useEffect } from "react";
import {
  Container,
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
  MenuItem
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  LocationOn as LocationIcon,
  Photo as PhotoIcon,
  Refresh as RefreshIcon
} from "@mui/icons-material";
import { apiService } from "../services/api";
import { TECNICOS, AYUDANTES } from "../utils/constants";

export const PanelAdmin = () => {
  const [avisos, setAvisos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAviso, setSelectedAviso] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    tecnico: "",
    estado: "",
    fechaDesde: "",
    fechaHasta: ""
  });

  const cargarAvisos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.listarAvisos(filters);
      setAvisos(response.data || []);
    } catch (err) {
      setError(err.message || "Error al cargar avisos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarAvisos();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const aplicarFiltros = () => {
    cargarAvisos();
  };

  const limpiarFiltros = () => {
    setFilters({
      tecnico: "",
      estado: "",
      fechaDesde: "",
      fechaHasta: ""
    });
  };

  const verDetalle = (aviso) => {
    setSelectedAviso(aviso);
    setDialogOpen(true);
  };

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
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h4" component="h1">
          Panel Administrativo
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={cargarAvisos}
          disabled={loading}
        >
          Actualizar
        </Button>
      </Box>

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
                  {TECNICOS.map((tecnico) => (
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

      {/* Mensajes de estado */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Loading */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Tabla de avisos */}
      {!loading && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Avisos ({avisos.length})
            </Typography>
            
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Aviso</TableCell>
                    <TableCell>Fecha Inicio</TableCell>
                    <TableCell>Técnico</TableCell>
                    <TableCell>Ayudante</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>GPS</TableCell>
                    <TableCell align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {avisos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No se encontraron avisos
                      </TableCell>
                    </TableRow>
                  ) : (
                    avisos.map((aviso) => (
                      <TableRow key={aviso.id}>
                        <TableCell>{aviso.aviso}</TableCell>
                        <TableCell>{formatearFecha(aviso.fecha_inicio)}</TableCell>
                        <TableCell>{aviso.tecnico}</TableCell>
                        <TableCell>{aviso.ayudante}</TableCell>
                        <TableCell>
                          <Chip
                            label={aviso.estado || "pendiente"}
                            color={getEstadoColor(aviso.estado)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {aviso.latitud && aviso.longitud ? (
                            <LocationIcon color="success" fontSize="small" />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            color="primary"
                            onClick={() => verDetalle(aviso)}
                            size="small"
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Dialog de detalle */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Detalle del Aviso: {selectedAviso?.aviso}
        </DialogTitle>
        <DialogContent>
          {selectedAviso && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2">Fecha Inicio:</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {formatearFecha(selectedAviso.fecha_inicio)}
                </Typography>
              </Grid>
              
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2">Hora Término:</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {selectedAviso.hora_termino}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2">Despachador:</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {selectedAviso.despachador}
                </Typography>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="subtitle2">Estado:</Typography>
                <Chip
                  label={selectedAviso.estado || "pendiente"}
                  color={getEstadoColor(selectedAviso.estado)}
                  size="small"
                />
              </Grid>

              {selectedAviso.atendido_por && (
                <Grid size={12}>
                  <Typography variant="subtitle2">Atendido por:</Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {selectedAviso.atendido_por}
                  </Typography>
                </Grid>
              )}

              {selectedAviso.direccion && (
                <Grid size={12}>
                  <Typography variant="subtitle2">Dirección:</Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {selectedAviso.direccion}
                  </Typography>
                </Grid>
              )}

              {selectedAviso.latitud && selectedAviso.longitud && (
                <Grid size={12}>
                  <Typography variant="subtitle2">Coordenadas GPS:</Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    Lat: {selectedAviso.latitud}, Lng: {selectedAviso.longitud}
                  </Typography>
                </Grid>
              )}

              <Grid size={12}>
                <Typography variant="subtitle2">Materiales utilizados:</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {selectedAviso.materiales}
                </Typography>
              </Grid>

              <Grid size={12}>
                <Typography variant="subtitle2">Trabajo realizado:</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {selectedAviso.trabajo}
                </Typography>
              </Grid>

              <Grid size={12}>
                <Typography variant="subtitle2">Creado:</Typography>
                <Typography variant="body2">
                  {formatearFecha(selectedAviso.created_at)}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};