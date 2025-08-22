const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const XLSX = require('xlsx');
const PDFDocument = require('pdfkit');
require('dotenv').config();

const { testConnection, initDatabase, dbAll, dbRun, dbGet } = require('./config/database-sqlite');
const authRoutes = require('./routes/auth');
const { authenticateAdmin } = require('./middleware/auth');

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
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177', 'http://localhost:5178', 'http://localhost:5179', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://127.0.0.1:5175', 'http://127.0.0.1:5176', 'http://127.0.0.1:5177', 'http://127.0.0.1:5178', 'http://127.0.0.1:5179'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (fotos)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Authentication routes
app.use('/contingencia/api/auth', authRoutes);

// Health check
app.get('/contingencia/api/health', (req, res) => {
  console.log('Health check ejecutándose...');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Contingencia API'
  });
});

// GET avisos (protected for admin panel)
app.get('/contingencia/api/avisos', authenticateAdmin, async (req, res) => {
  try {
    console.log('GET /avisos ejecutándose...');
    console.log('Query params:', req.query);
    
    // Construir query SQL con filtros
    let sql = 'SELECT * FROM avisos WHERE 1=1';
    const params = [];
    
    // Filtro por técnico
    if (req.query.tecnico) {
      sql += ' AND tecnico = ?';
      params.push(req.query.tecnico);
    }
    
    // Filtro por estado
    if (req.query.estado) {
      sql += ' AND estado = ?';
      params.push(req.query.estado);
    }
    
    // Filtro por fecha desde
    if (req.query.fechaDesde) {
      sql += ' AND DATE(fecha_inicio) >= DATE(?)';
      params.push(req.query.fechaDesde);
    }
    
    // Filtro por fecha hasta
    if (req.query.fechaHasta) {
      sql += ' AND DATE(fecha_inicio) <= DATE(?)';
      params.push(req.query.fechaHasta);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    console.log('SQL query:', sql);
    console.log('SQL params:', params);
    
    const avisos = await dbAll(sql, params);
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

// GET avisos/:id - Obtener aviso con fotos (protected)
app.get('/contingencia/api/avisos/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`GET /avisos/${id} ejecutándose...`);
    
    // Obtener aviso
    const aviso = await dbGet('SELECT * FROM avisos WHERE id = ?', [id]);
    
    if (!aviso) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Obtener fotos del aviso
    const fotos = await dbAll('SELECT * FROM fotos WHERE aviso_id = ? ORDER BY tipo, uploaded_at', [id]);
    
    // Organizar fotos por tipo
    const fotosPorTipo = {
      fachada: [],
      trabajo: [],
      poste: [],
      otras: []
    };
    
    fotos.forEach(foto => {
      if (fotosPorTipo[foto.tipo]) {
        fotosPorTipo[foto.tipo].push({
          id: foto.id,
          archivo: foto.archivo,
          archivo_original: foto.archivo_original,
          tamaño_bytes: foto.tamaño_bytes,
          tiene_gps: foto.tiene_gps,
          uploaded_at: foto.uploaded_at,
          url: `/uploads/avisos/${id}/${foto.tipo}/${foto.archivo}`
        });
      }
    });

    res.json({
      success: true,
      data: {
        ...aviso,
        fotos: fotosPorTipo,
        total_fotos: fotos.length
      }
    });
    
  } catch (error) {
    console.error('Error GET aviso por ID:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// PUT avisos/:id/estado - Cambiar estado de aviso (protected)
app.put('/contingencia/api/avisos/:id/estado', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    console.log(`PUT /avisos/${id}/estado ejecutándose...`);
    
    // Validar estado
    const estadosValidos = ['pendiente', 'en_proceso', 'completado', 'revisado'];
    if (!estado || !estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: 'Estado inválido. Estados permitidos: ' + estadosValidos.join(', ')
      });
    }

    // Verificar que el aviso existe
    const avisoExiste = await dbGet('SELECT id FROM avisos WHERE id = ?', [id]);
    if (!avisoExiste) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Actualizar estado
    await dbRun(
      'UPDATE avisos SET estado = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [estado, id]
    );

    // Obtener aviso actualizado
    const avisoActualizado = await dbGet('SELECT * FROM avisos WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Estado actualizado correctamente',
      data: avisoActualizado
    });
    
  } catch (error) {
    console.error('Error actualizando estado:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// PUT avisos/:id - Actualizar aviso completo (protected)
app.put('/contingencia/api/avisos/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
      atendidoPor, direccion, materiales, trabajo, latitud, longitud
    } = req.body;
    
    console.log(`PUT /avisos/${id} ejecutándose...`);
    
    // Validar campos obligatorios
    if (!aviso || !fechaInicio || !horaTermino || !despachador || !tecnico || !ayudante || !materiales || !trabajo) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios'
      });
    }

    // Verificar que el aviso existe
    const avisoExiste = await dbGet('SELECT id FROM avisos WHERE id = ?', [id]);
    if (!avisoExiste) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Actualizar aviso
    await dbRun(
      `UPDATE avisos SET 
        aviso = ?, 
        fecha_inicio = ?, 
        hora_termino = ?, 
        despachador = ?, 
        tecnico = ?, 
        ayudante = ?,
        atendido_por = ?, 
        direccion = ?, 
        materiales = ?, 
        trabajo = ?, 
        latitud = ?, 
        longitud = ?,
        geolocalizacion_fuente = ?,
        updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?`,
      [
        aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
        atendidoPor || null, direccion || null, materiales, trabajo,
        latitud || null, longitud || null,
        (latitud && longitud) ? 'manual' : null,
        id
      ]
    );

    // Obtener aviso actualizado
    const avisoActualizado = await dbGet('SELECT * FROM avisos WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Aviso actualizado correctamente',
      data: avisoActualizado
    });
    
  } catch (error) {
    console.error('Error actualizando aviso:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET estadísticas (protected)
app.get('/contingencia/api/estadisticas', authenticateAdmin, async (req, res) => {
  try {
    console.log('GET /estadisticas ejecutándose...');
    
    // Total de avisos
    const totalAvisos = await dbGet('SELECT COUNT(*) as total FROM avisos');
    
    // Avisos por estado
    const avisosPorEstado = await dbAll(`
      SELECT estado, COUNT(*) as count 
      FROM avisos 
      GROUP BY estado
    `);
    
    // Avisos por técnico
    const avisosPorTecnico = await dbAll(`
      SELECT tecnico, COUNT(*) as count 
      FROM avisos 
      GROUP BY tecnico
      ORDER BY count DESC
    `);
    
    // Avisos por mes (últimos 6 meses)
    const avisosPorMes = await dbAll(`
      SELECT 
        strftime('%Y-%m', fecha_inicio) as mes,
        COUNT(*) as count
      FROM avisos 
      WHERE fecha_inicio >= date('now', '-6 months')
      GROUP BY strftime('%Y-%m', fecha_inicio)
      ORDER BY mes
    `);
    
    // Avisos por día (última semana)
    const avisosPorDia = await dbAll(`
      SELECT 
        DATE(fecha_inicio) as dia,
        COUNT(*) as count
      FROM avisos 
      WHERE fecha_inicio >= date('now', '-7 days')
      GROUP BY DATE(fecha_inicio)
      ORDER BY dia
    `);
    
    // Avisos con GPS vs sin GPS
    const gpsStats = await dbAll(`
      SELECT 
        CASE WHEN latitud IS NOT NULL AND longitud IS NOT NULL 
          THEN 'Con GPS' 
          ELSE 'Sin GPS' 
        END as categoria,
        COUNT(*) as count
      FROM avisos 
      GROUP BY categoria
    `);
    
    // Total de fotos por tipo
    const fotosPorTipo = await dbAll(`
      SELECT tipo, COUNT(*) as count
      FROM fotos
      GROUP BY tipo
    `);

    res.json({
      success: true,
      data: {
        resumen: {
          total_avisos: totalAvisos.total,
          total_fotos: await dbGet('SELECT COUNT(*) as total FROM fotos').then(r => r.total)
        },
        avisos_por_estado: avisosPorEstado,
        avisos_por_tecnico: avisosPorTecnico,
        avisos_por_mes: avisosPorMes,
        avisos_por_dia: avisosPorDia,
        gps_stats: gpsStats,
        fotos_por_tipo: fotosPorTipo
      }
    });
    
  } catch (error) {
    console.error('Error GET estadísticas:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE avisos/:id - Eliminar aviso (protected)
app.delete('/contingencia/api/avisos/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`DELETE /avisos/${id} ejecutándose...`);
    
    // Verificar que el aviso existe
    const avisoExiste = await dbGet('SELECT id, aviso FROM avisos WHERE id = ?', [id]);
    if (!avisoExiste) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Eliminar archivos físicos asociados al aviso
    const fs = require('fs').promises;
    const avisoDir = path.join(__dirname, `../uploads/avisos/${id}`);
    try {
      await fs.rmdir(avisoDir, { recursive: true });
      console.log(`Directorio de fotos eliminado: ${avisoDir}`);
    } catch (error) {
      console.warn(`No se pudo eliminar directorio de fotos: ${error.message}`);
    }

    // Eliminar aviso de base de datos (CASCADE eliminará fotos automáticamente)
    const result = await dbRun('DELETE FROM avisos WHERE id = ?', [id]);
    
    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    res.json({
      success: true,
      message: `Aviso ${avisoExiste.aviso} eliminado correctamente`,
      data: {
        id: parseInt(id),
        aviso: avisoExiste.aviso,
        eliminado: true
      }
    });
    
  } catch (error) {
    console.error('Error eliminando aviso:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET personal (técnicos y ayudantes)
app.get('/contingencia/api/personal', async (req, res) => {
  try {
    console.log('GET /personal ejecutándose...');
    
    const personalData = await fs.readFile(path.join(__dirname, 'data/personal.json'), 'utf8');
    const personal = JSON.parse(personalData);
    
    res.json({
      success: true,
      data: personal
    });
    
  } catch (error) {
    console.error('Error GET personal:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// POST exportar excel (protected)
app.post('/contingencia/api/export/excel', authenticateAdmin, async (req, res) => {
  try {
    console.log('POST /export/excel ejecutándose...');
    const { avisoIds } = req.body;
    
    if (!avisoIds || !Array.isArray(avisoIds) || avisoIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere un array de IDs de avisos'
      });
    }

    // Obtener avisos seleccionados
    const placeholders = avisoIds.map(() => '?').join(',');
    const avisos = await dbAll(
      `SELECT * FROM avisos WHERE id IN (${placeholders}) ORDER BY fecha_inicio DESC`,
      avisoIds
    );

    if (avisos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No se encontraron avisos con los IDs proporcionados'
      });
    }

    // Preparar datos para Excel
    const excelData = avisos.map(aviso => ({
      'Aviso': aviso.aviso,
      'Fecha Inicio': new Date(aviso.fecha_inicio).toLocaleDateString('es-CL'),
      'Hora Término': aviso.hora_termino,
      'Despachador': aviso.despachador,
      'Técnico': aviso.tecnico,
      'Ayudante': aviso.ayudante,
      'Atendido Por': aviso.atendido_por || '',
      'Dirección': aviso.direccion || '',
      'Materiales': aviso.materiales,
      'Trabajo': aviso.trabajo,
      'Estado': aviso.estado || 'pendiente',
      'Tiene GPS': aviso.latitud && aviso.longitud ? 'Sí' : 'No',
      'Latitud': aviso.latitud || '',
      'Longitud': aviso.longitud || '',
      'Creado': new Date(aviso.created_at).toLocaleDateString('es-CL')
    }));

    // Crear workbook y worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Ajustar ancho de columnas
    const colWidths = [
      { wch: 15 }, // Aviso
      { wch: 12 }, // Fecha Inicio
      { wch: 12 }, // Hora Término
      { wch: 20 }, // Despachador
      { wch: 12 }, // Técnico
      { wch: 12 }, // Ayudante
      { wch: 25 }, // Atendido Por
      { wch: 40 }, // Dirección
      { wch: 50 }, // Materiales
      { wch: 50 }, // Trabajo
      { wch: 12 }, // Estado
      { wch: 10 }, // Tiene GPS
      { wch: 12 }, // Latitud
      { wch: 12 }, // Longitud
      { wch: 12 }  // Creado
    ];
    ws['!cols'] = colWidths;
    
    XLSX.utils.book_append_sheet(wb, ws, 'Avisos');
    
    // Generar archivo Excel
    const fileName = `avisos_${new Date().toISOString().split('T')[0]}.xlsx`;
    const filePath = path.join(__dirname, '../uploads/temp', fileName);
    
    // Asegurar que existe el directorio
    await fs.mkdir(path.join(__dirname, '../uploads/temp'), { recursive: true });
    
    XLSX.writeFile(wb, filePath);
    
    // Enviar archivo
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('Error enviando archivo:', err);
      }
      // Limpiar archivo temporal después de enviarlo
      fs.unlink(filePath).catch(console.error);
    });
    
  } catch (error) {
    console.error('Error exportando Excel:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// POST exportar PDF individual (protected)
app.post('/contingencia/api/export/pdf/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`POST /export/pdf/${id} ejecutándose...`);
    
    // Obtener aviso con fotos
    const aviso = await dbGet('SELECT * FROM avisos WHERE id = ?', [id]);
    
    if (!aviso) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Obtener fotos
    const fotos = await dbAll('SELECT * FROM fotos WHERE aviso_id = ? ORDER BY tipo, uploaded_at', [id]);

    // Crear PDF
    const doc = new PDFDocument({ margin: 50 });
    const fileName = `aviso_${aviso.aviso.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    const filePath = path.join(__dirname, '../uploads/temp', fileName);
    
    // Asegurar que existe el directorio
    await fs.mkdir(path.join(__dirname, '../uploads/temp'), { recursive: true });
    
    const stream = require('fs').createWriteStream(filePath);
    doc.pipe(stream);
    
    // Contenido del PDF
    doc.fontSize(20).text('Reporte de Aviso de Trabajo', { align: 'center' });
    doc.moveDown();
    
    // Información básica
    doc.fontSize(14).text(`Aviso: ${aviso.aviso}`, { continued: true })
       .text(`    Estado: ${aviso.estado || 'pendiente'}`, { align: 'right' });
    doc.moveDown(0.5);
    
    doc.fontSize(12);
    doc.text(`Fecha de Inicio: ${new Date(aviso.fecha_inicio).toLocaleString('es-CL')}`);
    doc.text(`Hora de Término: ${aviso.hora_termino}`);
    doc.text(`Despachador: ${aviso.despachador}`);
    doc.text(`Técnico: ${aviso.tecnico}    Ayudante: ${aviso.ayudante}`);
    
    if (aviso.atendido_por) {
      doc.text(`Atendido por: ${aviso.atendido_por}`);
    }
    
    if (aviso.direccion) {
      doc.text(`Dirección: ${aviso.direccion}`);
    }
    
    if (aviso.latitud && aviso.longitud) {
      doc.text(`Coordenadas GPS: ${aviso.latitud}, ${aviso.longitud}`);
    }
    
    doc.moveDown();
    
    // Trabajo realizado
    doc.fontSize(14).text('Trabajo Realizado', { underline: true });
    doc.fontSize(12).moveDown(0.5);
    doc.text(`Materiales utilizados: ${aviso.materiales}`);
    doc.moveDown(0.5);
    doc.text(`Descripción del trabajo: ${aviso.trabajo}`);
    doc.moveDown();
    
    // Información de fotos
    if (fotos.length > 0) {
      doc.fontSize(14).text('Evidencia Fotográfica', { underline: true });
      doc.fontSize(12).moveDown(0.5);
      
      const fotosPorTipo = {};
      fotos.forEach(foto => {
        if (!fotosPorTipo[foto.tipo]) {
          fotosPorTipo[foto.tipo] = [];
        }
        fotosPorTipo[foto.tipo].push(foto);
      });
      
      Object.entries(fotosPorTipo).forEach(([tipo, fotosArray]) => {
        const tipoLabel = {
          'fachada': 'Fachada',
          'trabajo': 'Trabajo',
          'poste': 'Poste',
          'otras': 'Otras'
        }[tipo] || tipo;
        
        doc.text(`${tipoLabel}: ${fotosArray.length} foto(s)`);
        fotosArray.forEach(foto => {
          doc.text(`  - ${foto.archivo_original} (${(foto.tamaño_bytes / 1024).toFixed(1)} KB)`, { indent: 20 });
        });
      });
    } else {
      doc.text('Sin evidencia fotográfica adjunta');
    }
    
    doc.moveDown();
    
    // Información del sistema
    doc.fontSize(10).text(`Generado el: ${new Date().toLocaleString('es-CL')}`, { align: 'right' });
    doc.text(`Creado: ${new Date(aviso.created_at).toLocaleString('es-CL')}`, { align: 'right' });
    
    doc.end();
    
    // Esperar a que termine de escribirse
    stream.on('finish', () => {
      res.download(filePath, fileName, (err) => {
        if (err) {
          console.error('Error enviando PDF:', err);
        }
        // Limpiar archivo temporal después de enviarlo
        fs.unlink(filePath).catch(console.error);
      });
    });
    
  } catch (error) {
    console.error('Error exportando PDF:', error);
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
      console.log(`🚀 Servidor Contingencia corriendo en puerto ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/contingencia/api/health`);
      console.log(`📋 Avisos: http://localhost:${PORT}/contingencia/api/avisos`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

startServer();