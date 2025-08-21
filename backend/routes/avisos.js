const express = require('express');
const router = express.Router();

const { uploadPhotos } = require('../middleware/upload');
const { validateAvisoData, sanitizeStrings } = require('../middleware/validation');
const {
  crearAviso,
  listarAvisos,
  obtenerAviso,
  actualizarEstado,
  eliminarAviso
} = require('../controllers/avisosController-sqlite');

// GET /contingencia/api/avisos/test - Endpoint de prueba
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Endpoint de prueba funcionando' });
});

// GET /contingencia/api/avisos - Listar avisos con filtros y paginación
router.get('/', listarAvisos);

// GET /contingencia/api/avisos/:id - Obtener aviso específico
router.get('/:id', obtenerAviso);

// POST /contingencia/api/avisos - Crear nuevo aviso
router.post('/', 
  uploadPhotos,
  sanitizeStrings,
  validateAvisoData,
  crearAviso
);

// PUT /contingencia/api/avisos/:id/estado - Actualizar estado
router.put('/:id/estado', actualizarEstado);

// DELETE /contingencia/api/avisos/:id - Eliminar aviso
router.delete('/:id', eliminarAviso);

module.exports = router;