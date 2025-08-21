const express = require('express');
const router = express.Router();
const { dbAll } = require('../config/database-sqlite');

// GET /contingencia/api/avisos - Listar avisos simple
router.get('/', async (req, res) => {
  try {
    console.log('GET /avisos ejecutandose...');
    
    const { dbAll } = require('../config/database-sqlite');
    const avisos = await dbAll('SELECT * FROM avisos ORDER BY created_at DESC');
    console.log('Avisos encontrados:', avisos.length);
    
    res.json({
      success: true,
      data: avisos
    });
    
  } catch (error) {
    console.error('Error en GET /avisos:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// POST /contingencia/api/avisos - Crear aviso simple
router.post('/', async (req, res) => {
  try {
    console.log('POST /avisos ejecutándose...');
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    console.log('Body keys:', Object.keys(req.body || {}));
    
    const {
      aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
      atendidoPor, direccion, materiales, trabajo
    } = req.body;

    console.log('Datos extraídos:', {
      aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante
    });

    if (!aviso || !fechaInicio || !horaTermino || !despachador || !tecnico || !ayudante || !materiales || !trabajo) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios'
      });
    }

    // Insertar en base de datos
    const { dbRun } = require('../config/database-sqlite');
    
    const result = await dbRun(
      `INSERT INTO avisos (
        aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante,
        atendidoPor || null, direccion || null, materiales, trabajo
      ]
    );

    console.log('Aviso insertado con ID:', result.lastID);

    res.status(201).json({
      success: true,
      message: 'Aviso creado exitosamente',
      data: {
        id: result.lastID,
        aviso: aviso
      }
    });
    
  } catch (error) {
    console.error('Error en POST /avisos:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;