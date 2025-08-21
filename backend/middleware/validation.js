const validator = require('validator');

const validateAvisoData = (req, res, next) => {
  const { aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, materiales, trabajo } = req.body;
  const errors = [];

  // Validar campos obligatorios
  if (!aviso || !validator.isLength(aviso.trim(), { min: 1 })) {
    errors.push('El campo "aviso" es obligatorio');
  }

  if (!fechaInicio || !validator.isISO8601(fechaInicio)) {
    errors.push('El campo "fechaInicio" debe ser una fecha válida');
  }

  if (!horaTermino || !validator.matches(horaTermino, /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)) {
    errors.push('El campo "horaTermino" debe tener formato HH:mm');
  }

  if (!despachador || !validator.isLength(despachador.trim(), { min: 1 })) {
    errors.push('El campo "despachador" es obligatorio');
  }

  if (!tecnico || !validator.isLength(tecnico.trim(), { min: 1 })) {
    errors.push('El campo "tecnico" es obligatorio');
  }

  if (!ayudante || !validator.isLength(ayudante.trim(), { min: 1 })) {
    errors.push('El campo "ayudante" es obligatorio');
  }

  if (!materiales || !validator.isLength(materiales.trim(), { min: 1 })) {
    errors.push('El campo "materiales" es obligatorio');
  }

  if (!trabajo || !validator.isLength(trabajo.trim(), { min: 1 })) {
    errors.push('El campo "trabajo" es obligatorio');
  }

  // Validar coordenadas si están presentes
  if (req.body.latitud && !validator.isFloat(req.body.latitud.toString(), { min: -90, max: 90 })) {
    errors.push('La latitud debe estar entre -90 y 90 grados');
  }

  if (req.body.longitud && !validator.isFloat(req.body.longitud.toString(), { min: -180, max: 180 })) {
    errors.push('La longitud debe estar entre -180 y 180 grados');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors
    });
  }

  next();
};

const sanitizeStrings = (req, res, next) => {
  const fieldsToSanitize = ['aviso', 'despachador', 'tecnico', 'ayudante', 'atendidoPor', 'direccion', 'materiales', 'trabajo'];
  
  fieldsToSanitize.forEach(field => {
    if (req.body[field] && typeof req.body[field] === 'string') {
      req.body[field] = validator.escape(req.body[field].trim());
    }
  });

  next();
};

module.exports = {
  validateAvisoData,
  sanitizeStrings
};