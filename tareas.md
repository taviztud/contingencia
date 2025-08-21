# Tareas de Desarrollo - Sistema Contingencia

*Última actualización: 21 de agosto, 2025*

## Estado General
**Fase Actual**: Planificación y Setup  
**Progreso Global**: 5%

---

## 📋 FASE 1: MVP (Minimum Viable Product)

### ✅ Tareas Completadas
- [x] **Análisis de requerimientos** - Completado
- [x] **Refactoring de especificaciones** - Completado
- [x] **Creación de documentación inicial** - Completado

### 🔄 Tareas en Progreso
*No hay tareas en progreso actualmente*

### ⏳ Tareas Pendientes

#### **1.1 Setup del Proyecto**
- [ ] **Crear estructura de carpetas del proyecto**
  - `/frontend` (React + Vite)
  - `/backend` (Node.js + Express)
  - `/database` (Scripts SQL)
  - `/uploads` (Almacenamiento de fotos)
  - `/docs` (Documentación)
  
- [ ] **Configurar frontend con Vite**
  - Inicializar proyecto React con Vite
  - Instalar Material UI v5
  - Configurar tema personalizado (#274C77, #f3f7fd)
  - Configurar estructura de carpetas (/src/components, /pages, etc.)
  - Setup de eslint y prettier

- [ ] **Configurar backend Node.js**
  - Inicializar proyecto con Express
  - Configurar estructura de carpetas
  - Instalar dependencias básicas (express, multer, cors, etc.)
  - Configurar variables de entorno
  - Setup de nodemon para desarrollo

#### **1.2 Base de Datos**
- [ ] **Crear scripts de base de datos**
  - Script de creación de base de datos
  - Tabla `avisos` con todos los campos especificados
  - Tabla `fotos` con relaciones FK
  - Índices para optimización
  - Script de datos de prueba

- [ ] **Configurar conexión MariaDB**
  - Configurar pool de conexiones
  - Variables de entorno para credenciales
  - Testing de conexión
  - Manejo de errores de conexión

#### **1.3 API Backend Básica**
- [ ] **Middleware de seguridad**
  - Configurar CORS
  - Rate limiting básico
  - Validación de requests
  - Manejo de errores global
  
- [ ] **Endpoints principales**
  - `POST /api/avisos` - Crear aviso
  - `GET /api/avisos` - Listar avisos
  - `GET /api/avisos/:id` - Detalle de aviso
  - `DELETE /api/avisos/:id` - Eliminar aviso
  - Middleware de validación para cada endpoint

- [ ] **Sistema de upload de archivos**
  - Configurar multer
  - Validación de tipos de archivo (jpg, png, heic)
  - Límites de tamaño (10MB por archivo)
  - Organización por carpetas `/uploads/avisos/[id]/[tipo]/`

#### **1.4 Frontend Básico**
- [ ] **Componentes base**
  - Layout principal con tema MUI
  - Componente de formulario principal
  - Componentes de campos reutilizables
  - Componente de upload de fotos por categoría
  
- [ ] **Formulario de aviso funcional**
  - Todos los campos especificados
  - Validación frontend
  - Selects con opciones predefinidas (técnicos, ayudantes)
  - Upload múltiple de fotos por categoría
  - Preview de archivos seleccionados
  
- [ ] **Integración con API**
  - Service layer para llamadas API
  - Manejo de errores
  - Loading states
  - Confirmación de envío exitoso

---

## 📋 FASE 2: Geolocalización

### ⏳ Tareas Pendientes
- [ ] **Instalar y configurar exifr**
  - Instalación de librería exifr
  - Wrapper/hook personalizado para lectura EXIF
  - Manejo de errores si no hay GPS en foto
  
- [ ] **Implementar extracción GPS**
  - Leer EXIF al seleccionar primera foto
  - Extraer latitud/longitud
  - Mostrar coordenadas en formulario (readonly)
  - Enviar coordenadas junto con form data
  
- [ ] **Backend: procesamiento GPS**
  - Recibir coordenadas del frontend
  - Validar formato de coordenadas
  - Almacenar en campos separados
  - Marcar fuente como 'foto'
  
- [ ] **Limpieza de metadatos**
  - Procesar fotos para remover EXIF
  - Mantener calidad de imagen
  - Optimizar tamaño si es necesario

---

## 📋 FASE 3: Panel Administrativo

### ⏳ Tareas Pendientes

#### **3.1 Autenticación**
- [ ] **Sistema de login**
  - JWT token generation/validation
  - Middleware de autenticación
  - Endpoints de login/logout
  - Persistencia de sesión (localStorage)
  
#### **3.2 Dashboard Administrativo**
- [ ] **Lista de avisos**
  - Vista tabular con paginación
  - Filtros por fecha, técnico, despachador, estado
  - Búsqueda por número de aviso
  - Ordenamiento por columnas
  
- [ ] **Vista de detalle**
  - Información completa del aviso
  - Galería de fotos por categoría
  - Mapa con ubicación (si hay GPS)
  - Opciones de descarga de fotos
  
#### **3.3 Gestión de Estados**
- [ ] **Cambio de estados**
  - Dropdown para cambiar estado
  - Confirmación de cambios
  - Log de cambios de estado
  
#### **3.4 Reportes Básicos**
- [ ] **Estadísticas**
  - Avisos por día/semana/mes
  - Distribución por técnico
  - Estados de avisos (gráficos)
  - Exportación básica

---

## 📋 FASE 4: Optimizaciones y Producción

### ⏳ Tareas Pendientes

#### **4.1 Performance**
- [ ] **Frontend**
  - Code splitting
  - Lazy loading de componentes
  - Optimización de imágenes
  - PWA capabilities
  
- [ ] **Backend**
  - Compresión de respuestas
  - Caché de consultas frecuentes
  - Optimización de queries
  
#### **4.2 Configuración LiteSpeed**
- [ ] **Server setup**
  - Configuración de virtual host
  - Headers de cache
  - Compresión gzip/brotli
  - Rate limiting a nivel servidor
  - SSL/HTTPS setup
  
#### **4.3 Seguridad Avanzada**
- [ ] **Hardening**
  - Helmet.js para headers de seguridad
  - Validación avanzada de archivos (magic numbers)
  - Sanitización de inputs
  - Logging de seguridad
  
#### **4.4 Monitoring**
- [ ] **Logs y métricas**
  - Structured logging
  - Error tracking
  - Performance monitoring
  - Backup automático de BD

---

## 🎯 Próximas Tareas Inmediatas

1. **Crear estructura de carpetas del proyecto**
2. **Configurar frontend con Vite + React + MUI**
3. **Configurar backend básico con Express**
4. **Crear scripts iniciales de base de datos**

---

## 📊 Métricas de Progreso

**Total de tareas**: 45  
**Completadas**: 3  
**En progreso**: 0  
**Pendientes**: 42  

**Estimación de tiempo**:
- Fase 1 (MVP): 2-3 semanas
- Fase 2 (Geolocalización): 1 semana  
- Fase 3 (Panel Admin): 2-3 semanas
- Fase 4 (Optimizaciones): 1-2 semanas

**Total estimado**: 6-9 semanas de desarrollo

---

*Este archivo se actualiza conforme se completan las tareas. Cada tarea completada se marca con ✅ y se mueve a la sección correspondiente.*