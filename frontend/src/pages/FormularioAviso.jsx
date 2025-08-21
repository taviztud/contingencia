import React, { useState, useEffect } from "react";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Divider,
  Alert
} from "@mui/material";
import { PhotoUpload } from "../components/PhotoUpload";
import { useExif } from "../hooks/useExif";
import { TECNICOS, AYUDANTES, FOTO_TIPOS } from "../utils/constants";

export const FormularioAviso = () => {
  const [form, setForm] = useState({
    aviso: "",
    fechaInicio: "",
    horaTermino: "",
    despachador: "",
    tecnico: "",
    ayudante: "",
    atendidoPor: "",
    direccion: "",
    materiales: "",
    trabajo: "",
  });

  const [fotos, setFotos] = useState({
    [FOTO_TIPOS.FACHADA]: [],
    [FOTO_TIPOS.TRABAJO]: [],
    [FOTO_TIPOS.POSTE]: [],
    [FOTO_TIPOS.OTRAS]: []
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { gpsData, extractGpsFromFile, resetGpsData } = useExif();
  const [gpsExtracted, setGpsExtracted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handlePhotoUpload = async (e, tipo) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const fileObjects = files.map(f => ({ name: f.name, file: f }));
    
    setFotos(prev => ({
      ...prev,
      [tipo]: [...prev[tipo], ...fileObjects]
    }));

    // Extraer GPS de la primera foto subida si aún no se ha hecho
    if (!gpsExtracted && files[0]) {
      const hasGps = await extractGpsFromFile(files[0]);
      if (hasGps) {
        setGpsExtracted(true);
      }
    }

    e.target.value = ""; // reset input
  };

  const handlePhotoRemove = (tipo, index) => {
    setFotos(prev => ({
      ...prev,
      [tipo]: prev[tipo].filter((_, i) => i !== index)
    }));

    // Si se elimina la primera foto y tenía GPS, resetear
    if (tipo === FOTO_TIPOS.FACHADA && index === 0 && gpsExtracted) {
      resetGpsData();
      setGpsExtracted(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Campos obligatorios
    if (!form.aviso.trim()) newErrors.aviso = "Campo obligatorio";
    if (!form.fechaInicio) newErrors.fechaInicio = "Campo obligatorio";
    if (!form.horaTermino) newErrors.horaTermino = "Campo obligatorio";
    if (!form.despachador.trim()) newErrors.despachador = "Campo obligatorio";
    if (!form.tecnico) newErrors.tecnico = "Campo obligatorio";
    if (!form.ayudante) newErrors.ayudante = "Campo obligatorio";
    if (!form.materiales.trim()) newErrors.materiales = "Campo obligatorio";
    if (!form.trabajo.trim()) newErrors.trabajo = "Campo obligatorio";

    // Fotos obligatorias
    if (fotos[FOTO_TIPOS.FACHADA].length === 0) {
      newErrors.fotosFachada = "Debe subir al menos una foto de fachada";
    }
    if (fotos[FOTO_TIPOS.TRABAJO].length === 0) {
      newErrors.fotosTrabajo = "Debe subir al menos una foto de trabajo";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        latitud: gpsData.latitud,
        longitud: gpsData.longitud,
        geolocalizacionFuente: gpsData.latitud ? 'foto' : null,
        fotos: {
          [FOTO_TIPOS.FACHADA]: fotos[FOTO_TIPOS.FACHADA].map(f => f.name),
          [FOTO_TIPOS.TRABAJO]: fotos[FOTO_TIPOS.TRABAJO].map(f => f.name),
          [FOTO_TIPOS.POSTE]: fotos[FOTO_TIPOS.POSTE].map(f => f.name),
          [FOTO_TIPOS.OTRAS]: fotos[FOTO_TIPOS.OTRAS].map(f => f.name)
        }
      };

      console.log("Formulario a enviar:", payload);
      // TODO: Enviar a API
      alert("Formulario enviado correctamente (demo)");
      
    } catch (error) {
      console.error("Error al enviar formulario:", error);
      alert("Error al enviar el formulario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ mb: 2, bgcolor: "primary.main", color: "white", px: 2, py: 1.5 }}>
        <Typography variant="h6" sx={{ fontSize: "0.90rem", fontWeight: 600 }}>
          Formulario de Aviso
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            {/* Identificación */}
            <Typography sx={{ fontSize: "0.90rem", fontWeight: 600, mb: 1 }}>
              Identificación
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <TextField
              required
              fullWidth
              label="Aviso"
              name="aviso"
              value={form.aviso}
              onChange={handleChange}
              margin="normal"
              error={!!errors.aviso}
              helperText={errors.aviso}
            />

            <TextField
              required
              fullWidth
              label="Fecha / Hora de inicio"
              name="fechaInicio"
              type="datetime-local"
              value={form.fechaInicio}
              onChange={handleChange}
              margin="normal"
              InputLabelProps={{ shrink: true }}
              error={!!errors.fechaInicio}
              helperText={errors.fechaInicio}
            />

            <TextField
              required
              fullWidth
              label="Hora de término"
              name="horaTermino"
              type="time"
              value={form.horaTermino}
              onChange={handleChange}
              margin="normal"
              InputLabelProps={{ shrink: true }}
              error={!!errors.horaTermino}
              helperText={errors.horaTermino}
            />

            <TextField
              required
              fullWidth
              label="Despachador"
              name="despachador"
              value={form.despachador}
              onChange={handleChange}
              margin="normal"
              error={!!errors.despachador}
              helperText={errors.despachador}
            />

            <FormControl fullWidth margin="normal" required error={!!errors.tecnico}>
              <InputLabel>Técnico</InputLabel>
              <Select
                name="tecnico"
                value={form.tecnico}
                label="Técnico"
                onChange={handleChange}
              >
                {TECNICOS.map((tecnico) => (
                  <MenuItem key={tecnico} value={tecnico}>
                    {tecnico}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal" required error={!!errors.ayudante}>
              <InputLabel>Ayudante</InputLabel>
              <Select
                name="ayudante"
                value={form.ayudante}
                label="Ayudante"
                onChange={handleChange}
              >
                {AYUDANTES.map((ayudante) => (
                  <MenuItem key={ayudante} value={ayudante}>
                    {ayudante}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Quién atendió en terreno"
              name="atendidoPor"
              value={form.atendidoPor}
              onChange={handleChange}
              margin="normal"
            />

            <TextField
              fullWidth
              label="Dirección"
              name="direccion"
              value={form.direccion}
              onChange={handleChange}
              margin="normal"
            />

            {/* Geolocalización */}
            {gpsData.latitud && gpsData.longitud && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Ubicación detectada: {gpsData.latitud}, {gpsData.longitud}
              </Alert>
            )}

            {/* Trabajo */}
            <Typography sx={{ fontSize: "0.90rem", fontWeight: 600, mt: 3, mb: 1 }}>
              Trabajo
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <TextField
              required
              fullWidth
              label="Materiales utilizados"
              name="materiales"
              value={form.materiales}
              onChange={handleChange}
              margin="normal"
              error={!!errors.materiales}
              helperText={errors.materiales}
            />

            <TextField
              required
              fullWidth
              label="Trabajo realizado"
              name="trabajo"
              value={form.trabajo}
              onChange={handleChange}
              margin="normal"
              multiline
              rows={3}
              error={!!errors.trabajo}
              helperText={errors.trabajo}
            />

            {/* Evidencia fotográfica */}
            <Typography sx={{ fontSize: "0.90rem", fontWeight: 600, mt: 3, mb: 1 }}>
              Evidencia fotográfica
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <PhotoUpload
              title="Foto fachada"
              required
              files={fotos[FOTO_TIPOS.FACHADA]}
              onUpload={(e) => handlePhotoUpload(e, FOTO_TIPOS.FACHADA)}
              onRemove={(index) => handlePhotoRemove(FOTO_TIPOS.FACHADA, index)}
            />
            {errors.fotosFachada && (
              <Typography color="error" variant="caption">
                {errors.fotosFachada}
              </Typography>
            )}

            <PhotoUpload
              title="Foto trabajo"
              required
              files={fotos[FOTO_TIPOS.TRABAJO]}
              onUpload={(e) => handlePhotoUpload(e, FOTO_TIPOS.TRABAJO)}
              onRemove={(index) => handlePhotoRemove(FOTO_TIPOS.TRABAJO, index)}
            />
            {errors.fotosTrabajo && (
              <Typography color="error" variant="caption">
                {errors.fotosTrabajo}
              </Typography>
            )}

            <PhotoUpload
              title="Foto poste"
              files={fotos[FOTO_TIPOS.POSTE]}
              onUpload={(e) => handlePhotoUpload(e, FOTO_TIPOS.POSTE)}
              onRemove={(index) => handlePhotoRemove(FOTO_TIPOS.POSTE, index)}
            />

            <PhotoUpload
              title="Otras fotos"
              files={fotos[FOTO_TIPOS.OTRAS]}
              onUpload={(e) => handlePhotoUpload(e, FOTO_TIPOS.OTRAS)}
              onRemove={(index) => handlePhotoRemove(FOTO_TIPOS.OTRAS, index)}
            />

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 3 }}
              disabled={loading}
            >
              {loading ? "Enviando..." : "Enviar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
};