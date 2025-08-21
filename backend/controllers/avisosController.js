const { pool } = require('../config/database');
const path = require('path');
const fs = require('fs').promises;

// Crear nuevo aviso
const crearAviso = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const {
      aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
      atendidoPor, direccion, materiales, trabajo, latitud, longitud, geolocalizacionFuente
    } = req.body;

    // Insertar aviso principal
    const [avisoResult] = await connection.execute(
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

    const avisoId = avisoResult.insertId;

    // Procesar archivos subidos si existen
    if (req.files) {
      const tipos = ['fachada', 'trabajo', 'poste', 'otras'];
      
      for (const tipo of tipos) {
        if (req.files[tipo]) {
          for (const file of req.files[tipo]) {
            // Crear directorio específico para este aviso
            const avisoDir = path.join(__dirname, `../../uploads/avisos/${avisoId}/${tipo}`);
            await fs.mkdir(avisoDir, { recursive: true });

            // Mover archivo a directorio final
            const finalPath = path.join(avisoDir, file.filename);
            await fs.rename(file.path, finalPath);

            // Guardar metadata en base de datos
            await connection.execute(
              `INSERT INTO fotos (aviso_id, tipo, archivo, archivo_original, tamaño_bytes)
               VALUES (?, ?, ?, ?, ?)`,
              [avisoId, tipo, file.filename, file.originalname, file.size]
            );
          }
        }
      }
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Aviso creado exitosamente',
      data: {
        id: avisoId,
        aviso: aviso
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Error creando aviso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    connection.release();
  }
};

// Listar avisos con filtros
const listarAvisos = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      tecnico, 
      despachador, 
      estado, 
      fechaInicio, 
      fechaFin 
    } = req.query;

    let whereClause = '';
    const params = [];

    const conditions = [];
    
    if (tecnico) {
      conditions.push('tecnico = ?');
      params.push(tecnico);
    }
    
    if (despachador) {
      conditions.push('despachador LIKE ?');
      params.push(`%${despachador}%`);
    }
    
    if (estado) {
      conditions.push('estado = ?');
      params.push(estado);
    }
    
    if (fechaInicio) {
      conditions.push('DATE(fecha_inicio) >= ?');
      params.push(fechaInicio);
    }
    
    if (fechaFin) {
      conditions.push('DATE(fecha_inicio) <= ?');
      params.push(fechaFin);
    }

    if (conditions.length > 0) {
      whereClause = 'WHERE ' + conditions.join(' AND ');
    }

    // Contar total de registros
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM avisos ${whereClause}`,
      params
    );
    
    const total = countResult[0].total;
    const offset = (page - 1) * limit;

    // Obtener avisos con paginación
    const [avisos] = await pool.execute(
      `SELECT 
        id, aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo, latitud, longitud,
        geolocalizacion_fuente, estado, created_at, updated_at
      FROM avisos 
      ${whereClause}
      ORDER BY fecha_inicio DESC
      LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      success: true,
      data: avisos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error listando avisos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Obtener aviso por ID
const obtenerAviso = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener datos del aviso
    const [avisos] = await pool.execute(
      `SELECT * FROM avisos WHERE id = ?`,
      [id]
    );

    if (avisos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aviso no encontrado'
      });
    }

    // Obtener fotos asociadas
    const [fotos] = await pool.execute(
      `SELECT id, tipo, archivo, archivo_original, tamaño_bytes, tiene_gps, uploaded_at 
       FROM fotos 
       WHERE aviso_id = ? 
       ORDER BY tipo, uploaded_at`,
      [id]
    );

    const aviso = avisos[0];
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

    const [result] = await pool.execute(
      `UPDATE avisos SET estado = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [estado, id]
    );

    if (result.affectedRows === 0) {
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
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;

    await connection.beginTransaction();

    // Obtener fotos para eliminar archivos físicos
    const [fotos] = await connection.execute(
      'SELECT archivo, tipo FROM fotos WHERE aviso_id = ?',
      [id]
    );

    // Eliminar aviso (las fotos se eliminan automáticamente por CASCADE)
    const [result] = await connection.execute(
      'DELETE FROM avisos WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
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

    await connection.commit();

    res.json({
      success: true,
      message: 'Aviso eliminado correctamente'
    });

  } catch (error) {
    await connection.rollback();
    console.error('Error eliminando aviso:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  crearAviso,
  listarAvisos,
  obtenerAviso,
  actualizarEstado,
  eliminarAviso
};