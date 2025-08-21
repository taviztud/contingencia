import React, { useState } from "react"; // updated with selects & validation
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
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
  IconButton,
  List,
  ListItem,
  ListItemText
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

const theme = createTheme({
  palette: {
    primary: { main: "#274C77" }, // Azul profundo
    background: { default: "#f3f7fd" }, // Fondo suave
  },
  typography: {
    allVariants: { fontSize: "0.90rem" },
  },
});

export default function App() {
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

  // opciones para selects
  const TECNICOS = ["Ángel", "Sebastián", "Franko"];
  const AYUDANTES = ["Luis", "Diego", "Aaron"];

  // Listas separadas por categoría (sin previsualización)
  const [fotosFachada, setFotosFachada] = useState([]);
  const [errors, setErrors] = useState({});
  const [fotosTrabajo, setFotosTrabajo] = useState([]);
  const [fotosPoste, setFotosPoste] = useState([]);
  const [fotosOtras, setFotosOtras] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onUpload = (e, kind) => {
    const files = Array.from(e.target.files || []);
    const names = files.map((f) => ({ name: f.name }));
    if (!names.length) return;
    if (kind === "fachada") setFotosFachada((prev) => [...prev, ...names]);
    if (kind === "trabajo") setFotosTrabajo((prev) => [...prev, ...names]);
    if (kind === "poste") setFotosPoste((prev) => [...prev, ...names]);
    if (kind === "otras") setFotosOtras((prev) => [...prev, ...names]);
    e.target.value = ""; // reset input
  };

  const onDelete = (kind, index) => {
    const drop = (arr) => arr.filter((_, i) => i !== index);
    if (kind === "fachada") setFotosFachada((prev) => drop(prev));
    if (kind === "trabajo") setFotosTrabajo((prev) => drop(prev));
    if (kind === "poste") setFotosPoste((prev) => drop(prev));
    if (kind === "otras") setFotosOtras((prev) => drop(prev));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validaciones obligatorias
    if (!form.aviso || !form.fechaInicio || !form.horaTermino || !form.despachador || !form.tecnico || !form.ayudante || !form.materiales || !form.trabajo || fotosFachada.length === 0 || fotosTrabajo.length === 0) {
      alert("Por favor complete todos los campos obligatorios y adjunte las fotos requeridas.");
      return;
    }

    const payload = {
      ...form,
      fotos: {
        fachada: fotosFachada.map((f) => f.name),
        trabajo: fotosTrabajo.map((f) => f.name),
        poste: fotosPoste.map((f) => f.name),
        otras: fotosOtras.map((f) => f.name),
      },
    };
    console.log("Formulario enviado", payload);
  };

  const FileList = ({ items, onRemove }) => (
    <List sx={{ mt: 1 }}>
      {items.map((file, index) => (
        <ListItem
          key={`${file.name}-${index}`}
          secondaryAction={
            <IconButton edge="end" aria-label="delete" onClick={() => onRemove(index)}>
              <DeleteIcon />
            </IconButton>
          }
        >
          <ListItemText primary={file.name} sx={{ fontSize: "0.90rem" }} />
        </ListItem>
      ))}
      {items.length === 0 && (
        <Typography variant="caption" sx={{ fontSize: "0.80rem" }} color="text.secondary">Aún no se han agregado archivos.</Typography>
      )}
    </List>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Box sx={{ mb: 2, bgcolor: "primary.main", color: "white", px: 2, py: 1.5 }}>
          <Typography variant="h6" sx={{ fontSize: "0.90rem", fontWeight: 600 }}>
            Formulario de Aviso
          </Typography>
        </Box>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Typography sx={{ fontSize: "0.90rem", fontWeight: 600, mb: 1 }}>Identificación</Typography>
              <Divider sx={{ mb: 2 }} />

              <TextField required fullWidth label="Aviso" name="aviso" value={form.aviso} onChange={handleChange} margin="normal" />
              <TextField required fullWidth label="Fecha / Hora de inicio" name="fechaInicio" type="datetime-local" value={form.fechaInicio} onChange={handleChange} margin="normal" InputLabelProps={{ shrink: true }} />
              <TextField required fullWidth label="Hora de término" name="horaTermino" type="time" value={form.horaTermino} onChange={handleChange} margin="normal" InputLabelProps={{ shrink: true }} />
              <TextField required fullWidth label="Despachador" name="despachador" value={form.despachador} onChange={handleChange} margin="normal" />
              <TextField required fullWidth label="Técnico" name="tecnico" value={form.tecnico} onChange={handleChange} margin="normal" />
              <TextField required fullWidth label="Ayudante" name="ayudante" value={form.ayudante} onChange={handleChange} margin="normal" />
              <TextField fullWidth label="Quién atendió en terreno" name="atendidoPor" value={form.atendidoPor} onChange={handleChange} margin="normal" />
              <TextField fullWidth label="Dirección" name="direccion" value={form.direccion} onChange={handleChange} margin="normal" />

              <Typography sx={{ fontSize: "0.90rem", fontWeight: 600, mt: 3, mb: 1 }}>Trabajo</Typography>
              <Divider sx={{ mb: 2 }} />
              <TextField required fullWidth label="Materiales utilizados" name="materiales" value={form.materiales} onChange={handleChange} margin="normal" />
              <TextField required fullWidth label="Trabajo realizado" name="trabajo" value={form.trabajo} onChange={handleChange} margin="normal" multiline rows={3} />

              {/* Evidencia fotográfica por categoría (botón por grupo) */}
              <Typography sx={{ fontSize: "0.90rem", fontWeight: 600, mt: 3, mb: 1 }}>Evidencia fotográfica</Typography>
              <Divider sx={{ mb: 2 }} />

              {/* Fachada */}
              <Typography sx={{ fontWeight: 600, mb: 1 }}>Foto fachada (obligatoria)</Typography>
              <Button variant="outlined" component="label">
                Subir foto fachada
                <input hidden type="file" accept="image/*" onChange={(e) => onUpload(e, "fachada")} />
              </Button>
              <FileList items={fotosFachada} onRemove={(i) => onDelete("fachada", i)} />

              {/* Trabajo */}
              <Typography sx={{ fontWeight: 600, mt: 2, mb: 1 }}>Foto trabajo (obligatoria)</Typography>
              <Button variant="outlined" component="label">
                Subir foto trabajo
                <input hidden type="file" accept="image/*" onChange={(e) => onUpload(e, "trabajo")} />
              </Button>
              <FileList items={fotosTrabajo} onRemove={(i) => onDelete("trabajo", i)} />

              {/* Poste */}
              <Typography sx={{ fontWeight: 600, mt: 2, mb: 1 }}>Foto poste (opcional)</Typography>
              <Button variant="outlined" component="label">
                Subir foto poste
                <input hidden type="file" accept="image/*" onChange={(e) => onUpload(e, "poste")} />
              </Button>
              <FileList items={fotosPoste} onRemove={(i) => onDelete("poste", i)} />

              {/* Otras */}
              <Typography sx={{ fontWeight: 600, mt: 2, mb: 1 }}>Otras fotos (opcional)</Typography>
              <Button variant="outlined" component="label">
                Subir otras fotos
                <input hidden type="file" accept="image/*" onChange={(e) => onUpload(e, "otras")} />
              </Button>
              <FileList items={fotosOtras} onRemove={(i) => onDelete("otras", i)} />

              <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 3 }}>
                Enviar
              </Button>
            </form>
          </CardContent>
        </Card>
      </Container>
    </ThemeProvider>
  );
}
