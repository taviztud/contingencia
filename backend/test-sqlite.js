const { dbGet, dbAll, initDatabase } = require('./config/database-sqlite');

async function testSQLite() {
  try {
    console.log('Probando SQLite...');
    
    // Inicializar BD
    await initDatabase();
    
    // Probar consulta simple
    const test = await dbGet('SELECT 1 as test');
    console.log('Test query:', test);
    
    // Contar avisos
    const count = await dbGet('SELECT COUNT(*) as count FROM avisos');
    console.log('Total avisos:', count);
    
    // Listar avisos
    const avisos = await dbAll('SELECT * FROM avisos LIMIT 3');
    console.log('Avisos:', avisos);
    
  } catch (error) {
    console.error('Error:', error);
  }
  
  process.exit(0);
}

testSQLite();