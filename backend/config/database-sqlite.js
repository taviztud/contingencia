const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

// Ruta de la base de datos SQLite
const dbPath = path.join(__dirname, '../data/contingencia.db');

// Crear conexión SQLite
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a SQLite:', err.message);
  } else {
    console.log('✅ Conexión a SQLite establecida correctamente');
  }
});

// Habilitar foreign keys
db.run('PRAGMA foreign_keys = ON');

// Función para ejecutar queries con promesas
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ changes: this.changes, lastID: this.lastID });
      }
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// Crear las tablas si no existen
const initDatabase = async () => {
  try {
    // Tabla avisos
    await dbRun(`
      CREATE TABLE IF NOT EXISTS avisos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        aviso VARCHAR(50) NOT NULL,
        fecha_inicio DATETIME NOT NULL,
        hora_termino TIME NOT NULL,
        despachador VARCHAR(100) NOT NULL,
        tecnico VARCHAR(50) NOT NULL,
        ayudante VARCHAR(50) NOT NULL,
        atendido_por VARCHAR(100),
        direccion TEXT,
        materiales TEXT NOT NULL,
        trabajo TEXT NOT NULL,
        latitud DECIMAL(10,8),
        longitud DECIMAL(11,8),
        geolocalizacion_fuente TEXT CHECK (geolocalizacion_fuente IN ('foto', 'manual')),
        estado TEXT CHECK (estado IN ('pendiente', 'en_proceso', 'completado', 'revisado')) DEFAULT 'pendiente',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabla fotos
    await dbRun(`
      CREATE TABLE IF NOT EXISTS fotos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        aviso_id INTEGER NOT NULL,
        tipo TEXT CHECK (tipo IN ('fachada', 'trabajo', 'poste', 'otras')) NOT NULL,
        archivo VARCHAR(255) NOT NULL,
        archivo_original VARCHAR(255) NOT NULL,
        tamaño_bytes INTEGER NOT NULL DEFAULT 0,
        tiene_gps BOOLEAN DEFAULT 0,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (aviso_id) REFERENCES avisos(id) ON DELETE CASCADE
      )
    `);

    // Crear índices para optimizar consultas
    await dbRun('CREATE INDEX IF NOT EXISTS idx_aviso ON avisos(aviso)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_fecha_inicio ON avisos(fecha_inicio)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_tecnico ON avisos(tecnico)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_estado ON avisos(estado)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_ayudante ON avisos(ayudante)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_despachador ON avisos(despachador)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_fecha_estado ON avisos(fecha_inicio, estado)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_tecnico_fecha ON avisos(tecnico, fecha_inicio)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_created_at ON avisos(created_at)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_updated_at ON avisos(updated_at)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_aviso_tipo ON fotos(aviso_id, tipo)');
    await dbRun('CREATE INDEX IF NOT EXISTS idx_foto_uploaded_at ON fotos(uploaded_at)');

    console.log('✅ Tablas SQLite creadas correctamente');
    
    // Insertar algunos datos de prueba si la tabla está vacía
    const count = await dbGet('SELECT COUNT(*) as count FROM avisos');
    if (count.count === 0) {
      await insertSampleData();
    }
    
  } catch (error) {
    console.error('❌ Error inicializando base de datos SQLite:', error);
  }
};

const insertSampleData = async () => {
  try {
    // Insertar avisos de prueba
    const aviso1 = await dbRun(`
      INSERT INTO avisos (
        aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        atendido_por, direccion, materiales, trabajo, latitud, longitud,
        geolocalizacion_fuente, estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'AV-2025-001', '2025-08-21 08:30:00', '12:45:00', 'Carlos Rodriguez',
      'Ángel', 'Luis', 'Juan Pérez - Conserje', 'Av. Principal 123, Santiago Centro',
      'Cable UTP Cat6 (50m), Conectores RJ45 (10 unidades)', 
      'Instalación de red ethernet en oficina principal.',
      -33.4489, -70.6693, 'foto', 'completado'
    ]);

    const aviso2 = await dbRun(`
      INSERT INTO avisos (
        aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
        direccion, materiales, trabajo, estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'AV-2025-002', '2025-08-21 14:00:00', '17:30:00', 'María González',
      'Sebastián', 'Diego', 'Calle Los Olivos 456, Providencia',
      'Router WiFi empresarial, Cable de alimentación',
      'Reemplazo de router defectuoso.', 'en_proceso'
    ]);

    console.log('✅ Datos de prueba insertados en SQLite');
  } catch (error) {
    console.error('❌ Error insertando datos de prueba:', error);
  }
};

// Test de conexión
const testConnection = async () => {
  try {
    await dbGet('SELECT 1 as test');
    return true;
  } catch (error) {
    console.error('❌ Error en test de conexión SQLite:', error);
    return false;
  }
};

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  initDatabase,
  testConnection
};