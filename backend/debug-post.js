const { dbRun } = require('./config/database-sqlite');

async function testPost() {
  try {
    console.log('Probando inserción directa...');
    
    const result = await dbRun(
      `INSERT INTO avisos (
        aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'TEST-001', '2025-08-21 16:00:00', '18:00:00', 'Test Dispatcher',
        'Ángel', 'Luis', null, null, 'Materiales de prueba', 'Trabajo de prueba'
      ]
    );
    
    console.log('Resultado inserción:', result);
    
  } catch (error) {
    console.error('Error en inserción:', error);
  }
  
  process.exit(0);
}

testPost();