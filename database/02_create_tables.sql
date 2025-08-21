-- Crear tablas para el sistema Contingencia
USE contingencia;

-- Tabla principal de avisos
CREATE TABLE IF NOT EXISTS avisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aviso VARCHAR(50) NOT NULL,
    fecha_inicio DATETIME NOT NULL,
    hora_termino TIME NOT NULL,
    despachador VARCHAR(100) NOT NULL,
    tecnico VARCHAR(50) NOT NULL,
    ayudante VARCHAR(50) NOT NULL,
    atendido_por VARCHAR(100) NULL,
    direccion TEXT NULL,
    materiales TEXT NOT NULL,
    trabajo TEXT NOT NULL,
    latitud DECIMAL(10,8) NULL,
    longitud DECIMAL(11,8) NULL,
    geolocalizacion_fuente ENUM('foto', 'manual') NULL,
    estado ENUM('pendiente', 'en_proceso', 'completado', 'revisado') DEFAULT 'pendiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices para optimización de consultas
    INDEX idx_aviso (aviso),
    INDEX idx_fecha_inicio (fecha_inicio),
    INDEX idx_despachador (despachador),
    INDEX idx_tecnico (tecnico),
    INDEX idx_fecha_tecnico (fecha_inicio, tecnico),
    INDEX idx_estado_fecha (estado, created_at)
);

-- Tabla de fotos
CREATE TABLE IF NOT EXISTS fotos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aviso_id INT NOT NULL,
    tipo ENUM('fachada', 'trabajo', 'poste', 'otras') NOT NULL,
    archivo VARCHAR(255) NOT NULL,
    archivo_original VARCHAR(255) NOT NULL,
    tamaño_bytes INT NOT NULL DEFAULT 0,
    tiene_gps BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Clave foránea con eliminación en cascada
    FOREIGN KEY (aviso_id) REFERENCES avisos(id) ON DELETE CASCADE,
    
    -- Índices para consultas eficientes
    INDEX idx_aviso_tipo (aviso_id, tipo),
    INDEX idx_tipo (tipo),
    INDEX idx_uploaded_at (uploaded_at)
);

-- Tabla de usuarios para el panel administrativo (opcional para MVP)
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) NULL,
    rol ENUM('admin', 'viewer') DEFAULT 'viewer',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    
    INDEX idx_username (username),
    INDEX idx_activo (activo)
);