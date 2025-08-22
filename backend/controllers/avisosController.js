const { dbRun, dbGet, dbAll } = require('../config/database-sqlite');
const path = require('path');
const fs = require('fs').promises;

// Crear nuevo aviso
const crearAviso = async (req, res) => {
  try {
    console.log('Creando aviso con datos:', req.body);
    
    const {
      aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
      atendidoPor, direccion, materiales, trabajo, latitud, longitud, geolocalizacionFuente
    } = req.body;

    // Insertar aviso principal
    const avisoResult = await dbRun(
      `INSERT INTO avisos (
        aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo, latitud, longitud,
        geolocalizacion_fuente
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
        atendidoPor || null, direccion || null, materiales, trabajo,
        latitud || null, longitud || null, geolocalizacionFuente || null
      ]
    );

    const avisoId = avisoResult.lastID;
    console.log('Aviso creado con ID:', avisoId);

    // TODO: Procesar archivos más tarde

    res.status(201).json({
      success: true,
      message: 'Aviso creado exitosamente',
      data: {
        id: avisoId,
        aviso: aviso
      }
    });

  } catch (error) {
    console.error('Error creando aviso:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Listar avisos con filtros
const listarAvisos = async (req, res) => {
  try {
    console.log('Listando avisos...');
    
    // Para simplificar, obtener todos los avisos sin filtros inicialmente
    const avisos = await dbAll(
      `SELECT 
        id, aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo, latitud, longitud,
        geolocalizacion_fuente, estado, created_at, updated_at
      FROM avisos 
      ORDER BY fecha_inicio DESC`
    );

    console.log('Avisos obtenidos:', avisos.length);

    res.json({
      success: true,
      data: avisos,
      pagination: {
        page: 1,
        limit: avisos.length,
        total: avisos.length,
        pages: 1
      }
    });

  } catch (error) {
    console.error('Error listando avisos:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Obtener aviso por ID
const obtenerAviso = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener datos del aviso
    const aviso = await dbGet(
      `SELECT * FROM avisos WHERE id = ?`,
      [id]
    );

    if (!aviso) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Obtener fotos asociadas
    const fotos = await dbAll(
      `SELECT id, tipo, archivo, archivo_original, tamaño_bytes, tiene_gps, uploaded_at 
       FROM fotos 
       WHERE aviso_id = ? 
       ORDER BY tipo, uploaded_at`,
      [id]
    );

    aviso.fotos = fotos;

    res.json({
      success: true,
      data: aviso
    });

  } catch (error) {
    console.error('Error obteniendo aviso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Actualizar estado de aviso
const actualizarEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosValidos = ['pendiente', 'en_proceso', 'completado', 'revisado'];
    
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: 'Estado no válido'
      });
    }

    const result = await dbRun(
      `UPDATE avisos SET estado = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [estado, id]
    );

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Estado actualizado correctamente'
    });

  } catch (error) {
    console.error('Error actualizando estado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Eliminar aviso
const eliminarAviso = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener fotos para eliminar archivos físicos
    const fotos = await dbAll(
      'SELECT archivo, tipo FROM fotos WHERE aviso_id = ?',
      [id]
    );

    // Eliminar aviso (las fotos se eliminan automáticamente por CASCADE)
    const result = await dbRun(
      'DELETE FROM avisos WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Eliminar archivos físicos
    for (const foto of fotos) {
      try {
        const filePath = path.join(__dirname, `../../uploads/avisos/${id}/${foto.tipo}/${foto.archivo}`);
        await fs.unlink(filePath);
      } catch (err) {
        console.warn(`No se pudo eliminar archivo: ${foto.archivo}`, err.message);
      }
    }

    // Eliminar directorio del aviso
    try {
      const avisoDir = path.join(__dirname, `../../uploads/avisos/${id}`);
      await fs.rmdir(avisoDir, { recursive: true });
    } catch (err) {
      console.warn(`No se pudo eliminar directorio del aviso ${id}`, err.message);
    }

    res.json({
      success: true,
      message: 'Aviso eliminado correctamente'
    });

  } catch (error) {
    console.error('Error eliminando aviso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

module.exports = {
  crearAviso,
  listarAvisos,
  obtenerAviso,
  actualizarEstado,
  eliminarAviso
};