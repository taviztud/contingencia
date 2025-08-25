# Auditoría Técnica – Contingencia

## Resumen ejecutivo
Código funcional y legible para una app full‑stack (Express + SQLite, React + Vite). La API cubre CRUD de avisos, autenticación JWT, exportación a Excel/PDF y manejo de archivos. El frontend usa MUI, routing y un servicio API unificado. Hay oportunidades claras de endurecimiento de seguridad, reducción de duplicación y mejoras DX.

## Hallazgos clave
- Seguridad
  - Credenciales admin por defecto en código y `.env` de ejemplo; `JWT_SECRET` con fallback débil.
  - CORS con lista de orígenes fija por puertos; difícil de mantener y propenso a errores.
  - Subida de archivos duplicada (en `server.js` y `middleware/upload.js`); la versión de `server.js` no limita número de archivos.
- Datos/DB
  - Campo y propiedad `tamaño_bytes` (con `ñ`) en SQLite y JS: válido pero frágil por encoding y tooling.
  - Filtros por fecha usan `DATE(col)` en SQL; puede deshabilitar índices.
- Correctitud/estabilidad
  - `.env.example` tiene una línea sin salto: `ALLOWED_FILE_TYPES=...heic# Configuración...` (potencial parsing incorrecto).
  - Directorio extraño `C?contingenciabackendservices` en raíz (posible residuo de extracción/codificación) que no se puede listar.
- Redundancias
  - Middleware de validación y subida no utilizado por `server.js` (se reimplementa ad‑hoc).
  - PDF: existe `services/pdfService.js` y `utils/pdfGenerator.js`, pero en `server.js` se genera PDF directamente.
- Rendimiento/robustez
  - Exportación Excel/PDF a archivo temporal y luego `res.download`: funciona; mejorable vía stream/buffer y limpieza centralizada.
  - Logs extensos a consola (PII posible). Falta logger con niveles/formatos.
- Frontend/DX
  - `API_BASE_URL` hardcodeado; debería venir de `import.meta.env`.
  - Construcción de URL de imágenes con `replace('/contingencia/api', '')`: frágil para despliegues.

## Recomendaciones inmediatas (1–2 sprints)
1. Seguridad y configuración
   - Requerir `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET` en producción; eliminar fallbacks débiles.
   - Cambiar CORS a dominio configurable (`API_CORS_ORIGIN`) o patrón regex.
2. Subidas y validación
   - Usar `uploadPhotos` y `validateAvisoData` desde `middleware/` en `server.js` y eliminar la configuración duplicada.
   - Añadir límite `files` en multer cuando se acepte `multipart`.
3. Base de datos
   - Evitar `DATE(fecha_inicio)` en filtros. Usar rangos: `fecha_inicio >= ? AND fecha_inicio < ?`.
   - Sustituir `tamaño_bytes` por `size_bytes` (añadir columna nueva, migrar, deprecar la anterior).
4. DX y limpieza
   - Arreglar `.env.example` (salto de línea faltante) y separar `frontend/.env` y `backend/.env`.
   - Eliminar/renombrar el directorio inválido en raíz.

## Sugerencias de cambio (snippets)
- CORS configurable (server.js):
  ```js
  const allowed = (process.env.API_CORS_ORIGIN || '').split(',').filter(Boolean);
  app.use(cors({ origin: allowed.length ? allowed : [/^http:\/\/localhost:\d+$/], credentials: true }));
  ```
- Filtro de fechas sin `DATE()`:
  ```js
  if (req.query.fechaDesde) { sql += ' AND fecha_inicio >= ?'; params.push(req.query.fechaDesde); }
  if (req.query.fechaHasta) { sql += ' AND fecha_inicio < datetime(?, "+1 day")'; params.push(req.query.fechaHasta); }
  ```
- API base en frontend (`vite.config` y uso):
  ```js
  // .env: VITE_API_BASE_URL=http://localhost:3001/contingencia/api
  export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  ```
- Reutilizar middleware en `server.js`:
  ```js
  const { uploadPhotos } = require('./middleware/upload');
  const { validateAvisoData, sanitizeStrings } = require('./middleware/validation');
  app.post('/contingencia/api/avisos', uploadPhotos, sanitizeStrings, validateAvisoData, async (req,res)=>{...});
  ```

## Mediano plazo
- Extraer generación de PDF en rutas a `PDFService` para una única fuente de verdad y tests unitarios.
- Introducir `pino` o `winston` con niveles y redacción de PII; middleware de manejo de errores uniforme.
- Añadir rate‑limiting y protección básica (e.g., `express-rate-limit`) para endpoints públicos.
- Tests: smoke del flujo principal (crear aviso con fotos, vista admin, exportaciones) + contract tests de API.

## Checklist de verificación
- [ ] `.env.example` corregido y secretos fuera del repo.
- [ ] CORS configurable por entorno.
- [ ] Middleware de subida/validación unificado.
- [ ] Filtros de fecha con rangos y sin funciones sobre columna.
- [ ] Campo `size_bytes` en BD y código JS actualizado.
- [ ] Frontend usa `VITE_API_BASE_URL` y URLs de `uploads` derivadas del host configurado.
- [ ] Logger y manejo de errores centralizado.
