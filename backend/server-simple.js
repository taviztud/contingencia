const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();

const { testConnection, initDatabase, dbAll, dbRun } = require('./config/database-sqlite');

const app = express();
const PORT = 3001; // Puerto diferente para evitar conflictos

// Configuración de multer para upload de archivos
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      const uploadDir = path.join(__dirname, '../uploads/temp');
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido'), false);
    }
  }
});

const uploadPhotos = upload.any();

// Middlewares básicos
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://127.0.0.1:5175'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/contingencia/api/health', (req, res) => {
  console.log('Health check ejecutándose...');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Contingencia API Simple'
  });
});

// GET avisos
app.get('/contingencia/api/avisos', async (req, res) => {
  try {
    console.log('GET /avisos ejecutándose...');
    const avisos = await dbAll('SELECT * FROM avisos ORDER BY created_at DESC');
    console.log('Avisos encontrados:', avisos.length);
    
    res.json({
      success: true,
      data: avisos
    });
  } catch (error) {
    console.error('Error GET avisos:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// POST avisos - detectar si hay archivos
app.post('/contingencia/api/avisos', (req, res, next) => {
  const contentType = req.headers['content-type'];
  
  if (contentType && contentType.includes('multipart/form-data')) {
    // Hay archivos, usar multer
    console.log('Detectado FormData, usando multer...');
    uploadPhotos(req, res, next);
  } else {
    // Solo JSON
    console.log('Detectado JSON, procesando directamente...');
    next();
  }
}, async (req, res) => {
  try {
    console.log('POST /avisos ejecutándose...');
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Body recibido:', req.body);
    console.log('Files recibidos:', req.files);
    
    const {
      aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
      atendidoPor, direccion, materiales, trabajo, latitud, longitud
    } = req.body;

    if (!aviso || !fechaInicio || !horaTermino || !despachador || !tecnico || !ayudante || !materiales || !trabajo) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios',
        received: req.body
      });
    }

    // Insertar aviso en base de datos
    const result = await dbRun(
      `INSERT INTO avisos (
        aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo, latitud, longitud,
        geolocalizacion_fuente
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
        atendidoPor || null, direccion || null, materiales, trabajo,
        latitud || null, longitud || null,
        (latitud && longitud) ? 'foto' : null
      ]
    );

    const avisoId = result.lastID;
    console.log('Aviso creado con ID:', avisoId);

    // Procesar archivos si existen
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const tipo = file.fieldname; // fachada, trabajo, poste, otras
        
        // Crear directorio específico para este aviso
        const avisoDir = path.join(__dirname, `../uploads/avisos/${avisoId}/${tipo}`);
        await fs.mkdir(avisoDir, { recursive: true });

        // Mover archivo desde temp a directorio final
        const finalPath = path.join(avisoDir, file.filename);
        await fs.rename(file.path, finalPath);

        // Guardar metadata en base de datos
        await dbRun(
          `INSERT INTO fotos (aviso_id, tipo, archivo, archivo_original, tamaño_bytes)
           VALUES (?, ?, ?, ?, ?)`,
          [avisoId, tipo, file.filename, file.originalname, file.size]
        );

        console.log(`Archivo ${file.originalname} guardado como ${file.filename}`);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Aviso creado exitosamente',
      data: {
        id: avisoId,
        aviso: aviso,
        fotosCount: req.files ? req.files.length : 0
      }
    });

  } catch (error) {
    console.error('Error POST avisos:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  console.log('404 para:', req.originalUrl);
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado'
  });
});

// Iniciar servidor
const startServer = async () => {
  try {
    await initDatabase();
    await testConnection();
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor SIMPLE corriendo en puerto ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/contingencia/api/health`);
      console.log(`📋 Avisos: http://localhost:${PORT}/contingencia/api/avisos`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

startServer();