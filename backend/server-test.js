const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();

const { testConnection, initDatabase, dbAll, dbRun } = require('./config/database-sqlite');

const app = express();
const PORT = 3002; // Puerto diferente

// Configuración básica de multer
const upload = multer({
  dest: path.join(__dirname, '../uploads/temp'),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));

// Health check
app.get('/contingencia/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'Test Server' });
});

// GET avisos
app.get('/contingencia/api/avisos', async (req, res) => {
  try {
    const avisos = await dbAll('SELECT * FROM avisos ORDER BY created_at DESC');
    res.json({ success: true, data: avisos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST avisos sin archivos (JSON)
app.post('/contingencia/api/avisos/json', express.json(), async (req, res) => {
  try {
    console.log('POST JSON - Body:', req.body);
    
    const { aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, atendidoPor, direccion, materiales, trabajo, gps } = req.body;

    const result = await dbRun(
      `INSERT INTO avisos (aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante, atendido_por, direccion, materiales, trabajo, latitud, longitud, geolocalizacion_fuente) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, atendidoPor || null, direccion || null, materiales, trabajo, gps?.latitud || null, gps?.longitud || null, (gps?.latitud && gps?.longitud) ? 'foto' : null]
    );

    res.status(201).json({
      success: true,
      message: 'Aviso creado exitosamente',
      data: { id: result.lastID, aviso }
    });
  } catch (error) {
    console.error('Error JSON:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST avisos con archivos (FormData)
app.post('/contingencia/api/avisos/files', upload.any(), async (req, res) => {
  try {
    console.log('POST FILES - Body:', req.body);
    console.log('POST FILES - Files:', req.files?.map(f => f.originalname));
    
    const { aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, atendidoPor, direccion, materiales, trabajo, latitud, longitud } = req.body;

    const result = await dbRun(
      `INSERT INTO avisos (aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante, atendido_por, direccion, materiales, trabajo, latitud, longitud, geolocalizacion_fuente) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, atendidoPor || null, direccion || null, materiales, trabajo, latitud || null, longitud || null, (latitud && longitud) ? 'foto' : null]
    );

    res.status(201).json({
      success: true,
      message: 'Aviso creado exitosamente',
      data: { 
        id: result.lastID, 
        aviso,
        fotosCount: req.files?.length || 0
      }
    });
  } catch (error) {
    console.error('Error FILES:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint no encontrado' });
});

// Iniciar
const startServer = async () => {
  try {
    await initDatabase();
    await testConnection();
    
    app.listen(PORT, () => {
      console.log(`🧪 Servidor TEST corriendo en puerto ${PORT}`);
      console.log(`📋 Avisos JSON: http://localhost:${PORT}/contingencia/api/avisos/json`);
      console.log(`📷 Avisos FILES: http://localhost:${PORT}/contingencia/api/avisos/files`);
    });
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

startServer();