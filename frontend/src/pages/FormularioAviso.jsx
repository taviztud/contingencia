import React, { useState } from "react";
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
  Alert,
  CircularProgress
} from "@mui/material";
import { FOTO_TIPOS } from "../utils/constants";
import { useAvisoForm } from "../hooks/useAvisoForm";
import { useExif } from "../hooks/useExif";
import { usePersonal } from "../hooks/usePersonal";
import { PhotoUpload } from "../components/PhotoUpload";

export const FormularioAviso = () => {
  const { tecnicos, ayudantes, loading: personalLoading } = usePersonal();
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

  const { loading, error, success, enviarAviso, resetForm } = useAvisoForm();
  const { gpsData, extractGpsFromFile, resetGpsData, setGpsDataManually } = useExif();
  const [gpsExtracted, setGpsExtracted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    
    // Limpiar mensajes al escribir
    if (error || success) {
      resetForm();
    }
  };

  const handlePhotoUpload = async (e, tipo) => {
    // Los archivos ya vienen procesados desde PhotoUpload (comprimidos + GPS extraído)
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setFotos(prev => ({
      ...prev,
      [tipo]: [...prev[tipo], ...files] // files ya son objetos con gpsData
    }));

    // Usar GPS de la primera foto que lo tenga
    if (!gpsExtracted) {
      const fileWithGps = files.find(fileObj => fileObj.gpsData);
      if (fileWithGps) {
        setGpsExtracted(true);
        // Actualizar estado GPS con los datos pre-extraídos
        const gps = fileWithGps.gpsData;
        console.log('Usando GPS pre-extraído:', gps);
        
        // Actualizar el hook useExif con datos pre-extraídos
        setGpsDataManually(gps);
      }
    }

    e.target.value = ""; // reset input
  };

  const handlePhotoRemove = (tipo, index) => {
    setFotos(prev => ({
      ...prev,
      [tipo]: prev[tipo].filter((_, i) => i !== index)
    }));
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
    
    try {
      const formDataWithPhotos = {
        ...form,
        fotos,
        gps: gpsData.latitud && gpsData.longitud ? {
          latitud: gpsData.latitud,
          longitud: gpsData.longitud
        } : null
      };
      
      await enviarAviso(formDataWithPhotos);
      
      // Limpiar formulario en caso de éxito
      setForm({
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
      
      setFotos({
        [FOTO_TIPOS.FACHADA]: [],
        [FOTO_TIPOS.TRABAJO]: [],
        [FOTO_TIPOS.POSTE]: [],
        [FOTO_TIPOS.OTRAS]: []
      });
      
      setErrors({});
      setGpsExtracted(false);
      resetGpsData();
      
    } catch (err) {
      console.error('Error enviando formulario:', err);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ 
        mb: 2, 
        bgcolor: "primary.main", 
        color: "primary.contrastText", 
        px: 2, 
        py: 1.5,
        borderRadius: 1
      }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Formulario de Aviso
        </Typography>
      </Box>

      {/* Mensajes de estado */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Aviso creado exitosamente
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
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
            />

            <TextField
              required
              fullWidth
              label="Despachador"
              name="despachador"
              value={form.despachador}
              onChange={handleChange}
              margin="normal"
            />

            <FormControl fullWidth margin="normal" required>
              <InputLabel>Técnico</InputLabel>
              <Select
                name="tecnico"
                value={form.tecnico}
                label="Técnico"
                onChange={handleChange}
              >
                {tecnicos.map((tecnico) => (
                  <MenuItem key={tecnico} value={tecnico}>
                    {tecnico}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal" required>
              <InputLabel>Ayudante</InputLabel>
              <Select
                name="ayudante"
                value={form.ayudante}
                label="Ayudante"
                onChange={handleChange}
              >
                {ayudantes.map((ayudante) => (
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

            {/* GPS Info */}
            {gpsData.latitud && gpsData.longitud && (
              <Box sx={{ 
                mt: 2, 
                p: 2, 
                bgcolor: "success.light", 
                borderRadius: 1,
                border: 1,
                borderColor: "success.main"
              }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "success.dark" }}>
                  📍 Coordenadas GPS extraídas:
                </Typography>
                <Typography variant="body2" sx={{ color: "success.dark" }}>
                  Latitud: {gpsData.latitud}
                </Typography>
                <Typography variant="body2" sx={{ color: "success.dark" }}>
                  Longitud: {gpsData.longitud}
                </Typography>
              </Box>
            )}

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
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
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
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
              startIcon={loading && <CircularProgress size={20} />}
            >
              {loading ? "Enviando..." : "Enviar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
};