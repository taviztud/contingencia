-- Crear base de datos Contingencia
-- Ejecutar como root/admin

CREATE DATABASE IF NOT EXISTS contingencia
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Crear usuario específico para la aplicación (opcional, recomendado para producción)
-- CREATE USER 'contingencia_user'@'localhost' IDENTIFIED BY 'password_seguro_aqui';
-- GRANT ALL PRIVILEGES ON contingencia.* TO 'contingencia_user'@'localhost';
-- FLUSH PRIVILEGES;

USE contingencia;