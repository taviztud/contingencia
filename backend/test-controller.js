console.log('Probando carga del controlador...');

try {
  const controller = require('./controllers/avisosController-sqlite');
  console.log('Controlador cargado:', Object.keys(controller));
  
  // Probar función listarAvisos
  console.log('Función listarAvisos:', typeof controller.listarAvisos);
  
} catch (error) {
  console.error('Error cargando controlador:', error);
}