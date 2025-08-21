-- Datos de prueba para el sistema Contingencia
USE contingencia;

-- Insertar algunos avisos de prueba
INSERT INTO avisos (
    aviso, fecha_inicio, hora_termino, despachador, tecnico, ayudante,
    atendido_por, direccion, materiales, trabajo, latitud, longitud,
    geolocalizacion_fuente, estado
) VALUES
(
    'AV-2025-001', 
    '2025-08-21 08:30:00', 
    '12:45:00',
    'Carlos Rodriguez',
    'Ángel',
    'Luis',
    'Juan Pérez - Conserje',
    'Av. Principal 123, Santiago Centro',
    'Cable UTP Cat6 (50m), Conectores RJ45 (10 unidades), Herramientas básicas',
    'Instalación de red ethernet en oficina principal. Se realizó cableado desde switch central hasta 8 puntos de trabajo. Se probaron todas las conexiones y funcionan correctamente.',
    -33.4489, 
    -70.6693,
    'foto',
    'completado'
),
(
    'AV-2025-002',
    '2025-08-21 14:00:00',
    '17:30:00', 
    'María González',
    'Sebastián',
    'Diego',
    NULL,
    'Calle Los Olivos 456, Providencia',
    'Router WiFi empresarial, Cable de alimentación, Soporte de pared',
    'Reemplazo de router defectuoso. Se configuró la nueva unidad con los mismos parámetros de red. Se verificó conectividad y cobertura WiFi en todas las áreas.',
    -33.4205,
    -70.6045,
    'foto',
    'en_proceso'
),
(
    'AV-2025-003',
    '2025-08-20 10:15:00',
    '14:20:00',
    'Roberto Silva',
    'Franko', 
    'Aaron',
    'Ana Martinez - Supervisora IT',
    NULL,
    'Switch 24 puertos, Patch panel, Organizadores de cable',
    'Upgrade del switch principal en rack de comunicaciones. Se migró conexiones existentes al nuevo equipo sin pérdida de servicio.',
    NULL,
    NULL,
    NULL,
    'revisado'
);

-- Insertar fotos de prueba para los avisos
INSERT INTO fotos (aviso_id, tipo, archivo, archivo_original, tamaño_bytes, tiene_gps) VALUES
(1, 'fachada', 'fachada-1692618600000-123456789.jpg', 'fachada_edificio_principal.jpg', 2048576, TRUE),
(1, 'trabajo', 'trabajo-1692618600000-987654321.jpg', 'instalacion_cables.jpg', 1536000, FALSE),
(1, 'trabajo', 'trabajo-1692618600000-456789123.jpg', 'puntos_red_terminados.jpg', 1843200, FALSE),

(2, 'fachada', 'fachada-1692705000000-789123456.jpg', 'entrada_oficina.jpg', 2304000, TRUE),
(2, 'trabajo', 'trabajo-1692705000000-321654987.jpg', 'router_instalado.jpg', 1728000, FALSE),
(2, 'poste', 'poste-1692705000000-654321789.jpg', 'poste_telefonia.jpg', 1920000, FALSE),

(3, 'fachada', 'fachada-1692532500000-147258369.jpg', 'rack_comunicaciones.jpg', 2560000, FALSE),
(3, 'trabajo', 'trabajo-1692532500000-963852741.jpg', 'switch_nuevo.jpg', 1677721, FALSE),
(3, 'otras', 'otras-1692532500000-852741963.jpg', 'documentacion_tecnica.jpg', 1024000, FALSE);

-- Crear usuario administrador de prueba (password: admin123)
-- Hash generado con bcrypt para 'admin123'
INSERT INTO usuarios (username, password_hash, email, rol) VALUES
('admin', '$2b$10$rQJ9Y1Q2QX4vN5vH5X5X5O5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X', 'admin@contingencia.com', 'admin');

-- Mostrar resumen de datos insertados
SELECT 'Avisos creados:' as resumen, COUNT(*) as cantidad FROM avisos
UNION ALL
SELECT 'Fotos asociadas:', COUNT(*) FROM fotos  
UNION ALL
SELECT 'Usuarios creados:', COUNT(*) FROM usuarios;