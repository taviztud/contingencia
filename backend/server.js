const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const { testConnection, initDatabase } = require('./config/database-sqlite');
const avisoRoutes = require('./routes/avisos-simple');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares de seguridad
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://www.marpaldi.cl', 'https://marpaldi.cl']
    : ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174']
}));

// Middlewares de parseo
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Servir archivos estáticos (fotos)
app.use('/contingencia/uploads', express.static(path.join(__dirname, '../uploads')));

// Ruta de health check
app.get('/contingencia/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Contingencia API'
  });
});

// Ruta de prueba directa
app.get('/contingencia/api/test-direct', (req, res) => {
  console.log('Test direct ejecutándose...');
  res.json({ message: 'Ruta directa funcionando' });
});

// Endpoint de avisos directo en server.js para debuggear
app.get('/contingencia/api/avisos-direct', async (req, res) => {
  try {
    console.log('Avisos direct ejecutándose...');
    const { dbAll } = require('./config/database-sqlite');
    const avisos = await dbAll('SELECT * FROM avisos LIMIT 5');
    console.log('Avisos encontrados:', avisos.length);
    res.json({
      success: true,
      data: avisos
    });
  } catch (error) {
    console.error('Error en avisos-direct:', error.message);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Debug middleware
app.use('/contingencia/api/avisos', (req, res, next) => {
  console.log(`${req.method} ${req.path} ejecutándose...`);
  console.log('Headers:', req.headers);
  next();
});

// Rutas principales
app.use('/contingencia/api/avisos', avisoRoutes);

// Manejo de errores 404 (DEBE IR AL FINAL)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado'
  });
});

// Manejo de errores global
app.use((error, req, res, next) => {
  console.error('Error:', error);
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Archivo demasiado grande. Máximo 10MB por archivo.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Demasiados archivos. Máximo 20 archivos por categoría.'
      });
    }
  }

  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Error interno del servidor'
      : error.message
  });
});

// Iniciar servidor
const startServer = async () => {
  try {
    // Inicializar base de datos SQLite
    await initDatabase();
    
    // Probar conexión a base de datos
    await testConnection();
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/contingencia/api/health`);
      console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'} (SQLite)`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

startServer();
