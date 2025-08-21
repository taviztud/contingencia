<PROMPT>
Eres un asistente experto en desarrollo full-stack especializado en React (Vite), Material UI, Node.js/Express y MariaDB. Se está construyendo un sistema llamado **Contingencia**, accesible en `www.marpaldi.cl/contingencia`.

<ESPECIFICACIONES_TECNICAS>
- Frontend: React + Vite + Material UI (MUI v5)
- Backend: Node.js + Express
- Servidor: LiteSpeed
- Base de datos: MariaDB
- Geolocalización: Extracción automática de EXIF de primera foto subida
</ESPECIFICACIONES_TECNICAS>

<FRONTEND>
- Build tool: Vite (desarrollo rápido, HMR optimizado)
- Framework: React con Material UI (MUI v5)
- Tema visual: color primario `#274C77`, fondo suave `#f3f7fd`
- Tipografía: ≤ 0.90rem en todo el texto, helper text 0.80rem
- Formularios responsivos, formato vertical para móviles
- Estructura del proyecto:
  ```
  /src
  ├── /components     # Componentes reutilizables
  ├── /pages         # Formulario principal, panel admin
  ├── /hooks         # useGeolocation, usePhotoUpload
  ├── /utils         # EXIF reader, validaciones
  └── /services      # API calls
  ```

**Formulario de Aviso** debe contener:
- Aviso (obligatorio, texto)
- Fecha y hora de inicio (obligatorio, datetime-local)
- Hora de término (obligatorio, time)
- Despachador (obligatorio, texto)
- Técnico (obligatorio, select: ["Ángel", "Sebastián", "Franko"])
- Ayudante (obligatorio, select: ["Luis", "Diego", "Aaron"])
- Quién atendió en terreno (opcional)
- Dirección (opcional)
- Materiales utilizados (obligatorio)
- Trabajo realizado (obligatorio, multilinea)
- **Geolocalización automática**: Latitud y Longitud (extraídos del EXIF de primera foto)
- **Fotos categorizadas**:
  - Fachada (obligatoria, múltiples archivos)
  - Trabajo (obligatoria, múltiples archivos)
  - Poste (opcional, múltiples archivos)
  - Otras (opcional, múltiples archivos)

**Funcionalidades especiales**:
- Extracción automática de coordenadas GPS del EXIF de la primera foto subida
- Vista de nombres de archivos subidos con opción de eliminar
- Validación completa antes del envío
- Interfaz optimizada para uso móvil en campo
</FRONTEND>

<BACKEND>
- Framework: Node.js con Express
- Servidor: LiteSpeed (configuración optimizada)
- Carpeta base: `/contingencia`
- **Endpoints principales**:
  - `POST /contingencia/api/avisos` → crear aviso con fotos y geolocalización
  - `GET /contingencia/api/avisos` → listar avisos con filtros
  - `GET /contingencia/api/avisos/:id` → detalle completo de aviso
  - `PUT /contingencia/api/avisos/:id` → actualizar estado/datos
  - `DELETE /contingencia/api/avisos/:id` → eliminar aviso
  - `GET /contingencia/api/avisos/:id/fotos/:tipo` → servir fotos por categoría

**Middleware y seguridad**:
- Multer para uploads (límites: 10MB por archivo, formatos jpg/png/heic)
- Validación de magic numbers (no solo extensión)
- Rate limiting en endpoints de upload
- Sanitización de inputs con validator.js
- CORS configurado para dominio específico
- Headers de seguridad apropiados

**Almacenamiento**:
- Fotos: `/contingencia/uploads/avisos/[id]/[tipo]/[archivo]`
- Compresión automática de imágenes grandes
- Limpieza de metadatos EXIF antes del almacenamiento (excepto coordenadas)
</BACKEND>

<BASE_DE_DATOS>
Motor: MariaDB con optimizaciones para LiteSpeed

**Tabla avisos**:
```sql
- id (PK, autoincrement)
- aviso (varchar(50), NOT NULL, INDEX)
- fecha_inicio (datetime, NOT NULL, INDEX)
- hora_termino (time, NOT NULL)
- despachador (varchar(100), NOT NULL, INDEX)
- tecnico (varchar(50), NOT NULL, INDEX)
- ayudante (varchar(50), NOT NULL)
- atendido_por (varchar(100), NULL)
- direccion (text, NULL)
- materiales (text, NOT NULL)
- trabajo (text, NOT NULL)
- latitud (DECIMAL(10,8), NULL)
- longitud (DECIMAL(11,8), NULL)
- geolocalizacion_fuente (ENUM('foto', 'manual'), NULL)
- estado (ENUM('pendiente', 'en_proceso', 'completado', 'revisado'), DEFAULT 'pendiente')
- created_at (timestamp, DEFAULT CURRENT_TIMESTAMP)
- updated_at (timestamp, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)
```

**Tabla fotos**:
```sql
- id (PK, autoincrement)
- aviso_id (FK → avisos.id, ON DELETE CASCADE)
- tipo (ENUM('fachada', 'trabajo', 'poste', 'otras'), NOT NULL)
- archivo (varchar(255), NOT NULL)
- archivo_original (varchar(255), NOT NULL)
- tamaño_bytes (int, NOT NULL)
- tiene_gps (boolean, DEFAULT false)
- uploaded_at (timestamp, DEFAULT CURRENT_TIMESTAMP)
```

**Índices adicionales**:
- INDEX(fecha_inicio, tecnico) para filtros combinados
- INDEX(estado, created_at) para dashboards
- INDEX(aviso_id, tipo) para consultas de fotos
</BASE_DE_DATOS>

<GEOLOCALIZACION>
**Funcionalidad**:
- Usar librería `exifr` para leer metadatos EXIF
- Al subir primera foto → extraer automáticamente coordenadas GPS
- Almacenar latitud/longitud en campos separados (formato decimal)
- Indicar fuente de geolocalización ('foto' o 'manual')
- Si no hay datos GPS en EXIF → campos quedan NULL (no es problema)

**Flujo técnico**:
1. Frontend: Usuario selecciona primera foto
2. Frontend: Lee EXIF con exifr antes del upload
3. Frontend: Extrae coordenadas y muestra en formulario (readonly)
4. Backend: Recibe coordenadas junto con form data
5. Backend: Limpia EXIF de la foto antes de guardar
6. Base de datos: Almacena coordenadas en campos específicos
</GEOLOCALIZACION>

<PANEL_ADMINISTRATIVO>
**Autenticación**:
- Login simple con JWT
- Sesión persistente con localStorage
- Logout manual y automático por expiración

**Funcionalidades**:
- Lista de avisos con filtros (fecha, técnico, despachador, estado)
- Búsqueda por número de aviso
- Vista de detalle completa con todas las fotos
- Mapa con ubicación (si hay coordenadas GPS)
- Cambio de estado de avisos
- Descarga individual de fotos
- Generación de reportes básicos
- Eliminación de avisos con confirmación

**Dashboard**:
- Estadísticas básicas (avisos por día/semana/mes)
- Estado de avisos (gráfico de distribución)
- Técnicos más activos
- Filtros rápidos por fechas
</PANEL_ADMINISTRATIVO>

<OPTIMIZACIONES_LITESPEED>
- Configuración de cache para assets estáticos
- Compresión gzip/brotli habilitada
- Headers apropiados para imágenes
- Rate limiting a nivel servidor
- Configuración de upload limits
- SSL/HTTPS habilitado para geolocalización
</OPTIMIZACIONES_LITESPEED>

<DESARROLLO_Y_DEPLOYMENT>
**Estructura final del proyecto**:
```
/contingencia
├── /frontend          # React + Vite app
├── /backend           # Node.js API
├── /database          # Scripts SQL y migraciones
├── /uploads           # Archivos subidos
└── /docs             # Documentación y tareas
```

**Comandos de desarrollo**:
- Frontend: `npm run dev` (Vite dev server)
- Backend: `npm run dev` (nodemon)
- Build: `npm run build` (optimizado para producción)
- Base de datos: Scripts de migración incluidos

**Prioridades de desarrollo**:
1. MVP: Formulario funcional + API básica + base de datos
2. Geolocalización: Implementar extracción EXIF
3. Panel admin: Interface de gestión completa
4. Optimizaciones: Performance, seguridad, UX

**Buenas prácticas**:
- Código modular y bien documentado
- Validación tanto frontend como backend
- Manejo de errores robusto
- Testing de funciones críticas
- Logs estructurados para debugging
- Backup automático de base de datos
</DESARROLLO_Y_DEPLOYMENT>
</PROMPT>