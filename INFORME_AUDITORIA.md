# Informe de Auditoría de Código - Proyecto Contingencia

**Fecha:** 8 de Diciembre de 2024
**Auditor:** Antigravity AI (Validación con Context7 MCP)

## 1. Resumen Ejecutivo

El código base presenta una aplicación funcional de gestión de contingencias (Frontend React + Backend Express/SQLite). Sin embargo, se han detectado **vulnerabilidades críticas de seguridad** que hacen que el sistema no sea apto para producción en su estado actual.

La arquitectura del backend es monolítica y necesita refactorización para ser mantenible. El frontend utiliza versiones de librerías "bleeding edge" (React 19, Vite 7) que requieren verificación de estabilidad.

## 2. Hallazgos Críticos (Seguridad)

### 🔴 2.1 Credenciales Hardcodeadas y Contraseñas en Texto Plano
**Archivo:** `backend/controllers/authController.js`
- **Problema:** Se comparan contraseñas en texto plano: `password === ADMIN_CREDENTIALS.password`.
- **Problema:** Las credenciales por defecto (`admin`/`admin123`) están escritas directamente en el código.
- **Riesgo:** Compromiso total del sistema si el código o el repositorio son accedidos.
- **Solución:** Implementar `bcrypt` para hashing de contraseñas. Almacenar usuarios en base de datos, no en variables.

### 🔴 2.2 Exposición de Archivos Subidos
**Archivo:** `backend/server.js`
- **Problema:** `app.use('/uploads', express.static(...))` sirve todos los archivos subidos sin autenticación.
- **Riesgo:** Cualquier usuario con la URL de una foto puede verla, independientemente de sus permisos.
- **Solución:** Servir archivos a través de un endpoint protegido que verifique el token JWT.

### 🟠 2.3 Secretos JWT y Configuración
**Archivo:** `backend/controllers/authController.js`
- **Problema:** Uso de un secreto por defecto hardcodeado (`contingencia-secret-key-2024`) si falla la variable de entorno.
- **Solución:** Fallar el inicio del servidor si `JWT_SECRET` no está definido en el entorno.

### 🟠 2.4 CORS Permisivo y Hardcodeado
**Archivo:** `backend/server.js`
- **Problema:** Lista hardcodeada de orígenes permitidos (`localhost:5173` hasta `5179`).
- **Solución:** Configurar CORS dinámicamente mediante variables de entorno.

## 3. Arquitectura y Diseño

### ⚠️ 3.1 Backend Monolítico (`server.js`)
- **Problema:** El archivo `server.js` (800+ líneas) maneja rutas, lógica de negocio, configuración de Multer, generación de PDF y Excel.
- **Impacto:** Dificulta el mantenimiento y los tests unitarios.
- **Recomendación:**
  - Mover rutas a `routes/avisos.js`.
  - Mover lógica a `controllers/avisosController.js`.
  - Mover configuración de Multer a `middleware/upload.js`.

### ⚠️ 3.2 Frontend: Mezcla de Lógica UI y Servicio
**Archivo:** `frontend/src/services/api.js`
- **Problema:** El servicio API manipula el DOM (`document.body.appendChild`) y dispara eventos de ventana (`window.dispatchEvent`).
- **Recomendación:** El servicio solo debe devolver datos. La manipulación del DOM y redirecciones deben ocurrir en los componentes o hooks (ej. un `useAuth` hook o Contexto).

## 4. Calidad de Código y Mantenibilidad

### ℹ️ 4.1 Inconsistencia de Idioma
- **Observación:** Mezcla de inglés y español en nombres de variables y comentarios (ej. `authController` vs `fecha_inicio`).
- **Recomendación:** Estandarizar a Inglés para código/variables y Español para textos de UI.

### ℹ️ 4.2 Validación de Datos
- **Problema:** Validación manual de campos con `if (!aviso || !tecnico...)`.
- **Recomendación:** Usar librerías como **Zod** o **Joi** para validación de esquemas robusta en backend y frontend.

### ℹ️ 4.3 Manejo de Errores
- **Problema:** Backend tiende a responder con 500 para todo error. Frontend usa `console.error` y `alert` intrusivos.
- **Recomendación:** Middleware de manejo de errores centralizado en Express. Feedback visual (Toast/Snackbar) en Frontend en lugar de `alert`.

## 5. Auditoría de Dependencias

### ❓ React 19 y Vite 7
- **Archivo:** `frontend/package.json`
- **Observación:** Se declaran versiones `react: ^19.1.1` y `vite: ^7.1.2`.
- **Análisis Context7:** React 19 está en fases release candidate y Vite 7 es muy reciente.
- **Riesgo:** Posibles incompatibilidades con librerías del ecosistema (MUI, React Router) que pueden no estar listas para React 19.
- **Acción:** Verificar si estas versiones son intencionales. Si se busca estabilidad, volver a React 18.3.1 y Vite 5/6.

### 💾 Base de Datos (SQLite)
- **Estado:** Correcto uso de `sqlite3` con Wrapper de Promesas.
- **Mejora:** Considerar `better-sqlite3` para mejor rendimiento y API síncrona más limpia, o usar un ORM ligero como Prisma si la complejidad crece.

## 6. Plan de Acción Recomendado

### Prioridad Alta (Inmediato)
1.  **Seguridad Auth:** Reemplazar lógica de login en `authController.js`. Usar `bcrypt.compare`. Eliminar credenciales del código.
2.  **Protección Assets:** Eliminar `express.static('/uploads')` y crear ruta `GET /api/uploads/:file` protegida con `authenticateToken`.
3.  **Variables de Entorno:** Crear `.env.example` y asegurar que `server.js` lea `PORT` y secretos de `process.env`.

### Prioridad Media (Refactorización)
4.  **Modularizar Backend:** Separar `server.js` en Rutas y Controladores.
5.  **Limpiar Frontend API:** Refactorizar `api.js` para no tocar el DOM.
6.  **Validación:** Integrar `zod` para validar formularios y payloads.

### Prioridad Baja (Mejora Continua)
7.  **Testing:** Añadir tests unitarios (Jest/Vitest) para los controladores del backend.
8.  **Logging:** Reemplazar `console.log` con una librería de logging (ej. `winston`) para producción.
