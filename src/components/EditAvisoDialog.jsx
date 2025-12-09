import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Divider
} from "@mui/material";
import { supabase } from "../lib/supabase";
import { usePersonal } from "../hooks/usePersonal";

export const EditAvisoDialog = ({ open, onClose, aviso, onAvisoUpdated }) => {
  const { tecnicos, ayudantes } = usePersonal();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    latitud: "",
    longitud: ""
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open && aviso) {
      setForm({
        aviso: aviso.aviso || "",
        fechaInicio: aviso.fecha_inicio || "",
        horaTermino: aviso.hora_termino || "",
        despachador: aviso.despachador || "",
        tecnico: aviso.tecnico || "",
        ayudante: aviso.ayudante || "",
        atendidoPor: aviso.atendido_por || "",
        direccion: aviso.direccion || "",
        materiales: aviso.materiales || "",
        trabajo: aviso.trabajo || "",
        latitud: aviso.latitud || "",
        longitud: aviso.longitud || ""
      });
      setError("");
      setSuccess("");
      setErrors({});
    }
  }, [open, aviso]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.aviso.trim()) newErrors.aviso = "Campo obligatorio";
    if (!form.fechaInicio) newErrors.fechaInicio = "Campo obligatorio";
    if (!form.horaTermino) newErrors.horaTermino = "Campo obligatorio";
    if (!form.despachador.trim()) newErrors.despachador = "Campo obligatorio";
    if (!form.tecnico) newErrors.tecnico = "Campo obligatorio";
    if (!form.ayudante) newErrors.ayudante = "Campo obligatorio";
    if (!form.materiales.trim()) newErrors.materiales = "Campo obligatorio";
    if (!form.trabajo.trim()) newErrors.trabajo = "Campo obligatorio";
    if (form.latitud && !form.longitud) newErrors.longitud = "Falta longitud";
    if (form.longitud && !form.latitud) newErrors.latitud = "Falta latitud";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const updateData = {
        aviso: form.aviso,
        fecha_inicio: form.fechaInicio,
        hora_termino: form.horaTermino,
        despachador: form.despachador,
        tecnico: form.tecnico,
        ayudante: form.ayudante,
        atendido_por: form.atendidoPor,
        direccion: form.direccion,
        materiales: form.materiales,
        trabajo: form.trabajo,
        latitud: form.latitud ? parseFloat(form.latitud) : null,
        longitud: form.longitud ? parseFloat(form.longitud) : null,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('avisos')
        .update(updateData)
        .eq('id', aviso.id)
        .select()
        .single();

      if (error) throw error;

      setSuccess("Aviso actualizado correctamente");
      if (onAvisoUpdated) onAvisoUpdated(data);

      setTimeout(() => {
        onClose();
      }, 1000);

    } catch (err) {
      console.error(err);
      setError(err.message || "Error al actualizar el aviso");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  if (!aviso) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '80vh' }
      }}
    >
      <DialogTitle>Editar Aviso #{aviso.aviso}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          {/* Form fields - simplified rendering logic */}
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, mt: 2 }}>Identificación</Typography>
          <Divider sx={{ mb: 2 }} />

          <TextField required fullWidth label="Aviso" name="aviso" value={form.aviso} onChange={handleChange} margin="normal" error={!!errors.aviso} helperText={errors.aviso} />
          <TextField required fullWidth label="Fecha Inicio" name="fechaInicio" type="datetime-local" value={form.fechaInicio} onChange={handleChange} margin="normal" InputLabelProps={{ shrink: true }} />
          <TextField required fullWidth label="Hora Término" name="horaTermino" type="time" value={form.horaTermino} onChange={handleChange} margin="normal" InputLabelProps={{ shrink: true }} />
          <TextField required fullWidth label="Despachador" name="despachador" value={form.despachador} onChange={handleChange} margin="normal" />

          <FormControl fullWidth margin="normal" required>
            <InputLabel>Técnico</InputLabel>
            <Select name="tecnico" value={form.tecnico} label="Técnico" onChange={handleChange}>
              {tecnicos.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal" required>
            <InputLabel>Ayudante</InputLabel>
            <Select name="ayudante" value={form.ayudante} label="Ayudante" onChange={handleChange}>
              {ayudantes.map(a => <MenuItem key={a} value={a}>{a}</MenuItem>)}
            </Select>
          </FormControl>

          <TextField fullWidth label="Quién atendió" name="atendidoPor" value={form.atendidoPor} onChange={handleChange} margin="normal" />
          <TextField fullWidth label="Dirección" name="direccion" value={form.direccion} onChange={handleChange} margin="normal" />

          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, mt: 3 }}>Trabajo</Typography>
          <Divider sx={{ mb: 2 }} />

          <TextField required fullWidth label="Materiales" name="materiales" value={form.materiales} onChange={handleChange} margin="normal" multiline rows={2} />
          <TextField required fullWidth label="Trabajo" name="trabajo" value={form.trabajo} onChange={handleChange} margin="normal" multiline rows={3} />

          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, mt: 3 }}>Coordenadas GPS</Typography>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField fullWidth label="Latitud" name="latitud" type="number" inputProps={{ step: "any" }} value={form.latitud} onChange={handleChange} margin="normal" />
            <TextField fullWidth label="Longitud" name="longitud" type="number" inputProps={{ step: "any" }} value={form.longitud} onChange={handleChange} margin="normal" />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={loading} color="inherit">Cancelar</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading} startIcon={loading && <CircularProgress size={16} />}>Guardar Cambios</Button>
      </DialogActions>
    </Dialog>
  );
};