# 🧪 TEST MANUAL - Sistema Contingencia

## 📋 Estado Actual del Sistema

✅ **Frontend**: http://localhost:5173  
✅ **Backend**: http://localhost:3001  
✅ **Autenticación JWT**: Implementada  
✅ **Performance**: Optimizada  

## 🔐 Credenciales de Administrador

- **Usuario**: `admin`
- **Contraseña**: `admin123`

## 🚀 Pasos para Probar el Sistema

### 1. Verificar que los Servidores Estén Funcionando

Abre tu navegador y ve a: **http://localhost:5173**

Deberías ver:
- La página principal del Sistema Contingencia
- El formulario para crear nuevos avisos
- Un botón "Nuevo Aviso" en la navegación
- **NO** deberías ver el botón "Panel Admin" (porque no estás autenticado)

### 2. Intentar Acceder al Panel Admin Sin Autenticación

Ve directamente a: **http://localhost:5173/admin**

Deberías ver:
- El formulario de login
- Campos para Usuario y Contraseña
- El título "Panel Administrativo"

### 3. Probar Login con Credenciales Incorrectas

En el formulario de login, ingresa:
- Usuario: `admin`
- Contraseña: `contraseñaincorrecta`

Deberías ver:
- Un mensaje de error "Credenciales inválidas"
- El formulario permanece visible

### 4. Probar Login con Credenciales Correctas

Ingresa las credenciales correctas:
- Usuario: `admin`
- Contraseña: `admin123`

Deberías ver:
- Acceso inmediato al Panel Admin
- Tabla con 9 avisos existentes
- Pestañas: "Avisos" y "Estadísticas"
- En la navegación superior: botón "Panel Admin" ahora visible
- Tu nombre de usuario "admin" en la esquina superior derecha
- Botón "Salir"

### 5. Explorar el Panel Admin

**Pestaña Avisos:**
- Lista de avisos con información completa
- Filtros por técnico, estado, fechas
- Botones de exportación
- Checkboxes para seleccionar avisos
- Botón "Ver" para detalles de cada aviso

**Pestaña Estadísticas:**
- Resumen general (Total avisos: 9, Total fotos: 4)
- Avisos por estado
- Avisos por técnico
- Estadísticas de geolocalización
- Fotos por tipo

### 6. Probar Funcionalidades del Panel Admin

1. **Filtrar avisos**: Selecciona un técnico en los filtros y presiona "Aplicar Filtros"
2. **Ver detalle**: Haz clic en el botón "Ver" (👁️) de cualquier aviso
3. **Cambiar estado**: Usa el selector de estado en cualquier aviso
4. **Eliminar aviso**: Haz clic en el botón "Eliminar" (🗑️) rojo de cualquier aviso
   - Aparecerá un dialog de confirmación con detalles del aviso
   - Haz clic en "Eliminar Aviso" para confirmar
   - El aviso desaparecerá de la lista inmediatamente
5. **Seleccionar avisos**: Marca algunos avisos con los checkboxes
6. **Exportar**: Intenta exportar los avisos seleccionados

### 7. Probar la Navegación Protegida

1. **Logout**: Haz clic en "Salir" en la esquina superior derecha
2. **Verificar redirección**: Deberías volver al formulario de login
3. **Intentar acceso directo**: Ve a http://localhost:5173/admin
4. **Verificar protección**: Deberías ver nuevamente el formulario de login

### 8. Probar Performance (Lazy Loading)

1. **Navegación rápida**: Alterna entre "/" y "/admin" varias veces
2. **Carga de componentes**: Observa que las páginas cargan rápidamente
3. **Indicadores de carga**: Deberías ver spinners mientras cargan los componentes

## 🔧 Verificación Técnica (Opcional)

Si quieres verificar los endpoints directamente:

```bash
# Test health check
curl http://localhost:3001/contingencia/api/health

# Test login
curl -X POST http://localhost:3001/contingencia/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Test protected endpoint (sin token - debería fallar)
curl http://localhost:3001/contingencia/api/avisos

# Test protected endpoint (con token - debería funcionar)
curl http://localhost:3001/contingencia/api/avisos \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 🎯 Qué Buscar en el Test

### ✅ Autenticación Funcionando Correctamente:
- Login exitoso con credenciales correctas
- Rechazo de credenciales incorrectas
- Protección de rutas administrativas
- Logout funcionando
- Navegación contextual (mostrar/ocultar Panel Admin)

### ✅ Performance Optimizada:
- Carga rápida de componentes
- Lazy loading funcionando
- Navegación fluida
- Base de datos respondiendo rápidamente

### ✅ Funcionalidades Completas:
- **CRUD de avisos**: Crear, Leer, Actualizar y **ELIMINAR**
- **Sistema de filtrado**: Por técnico, estado, fechas
- **Estadísticas en tiempo real**: Resúmenes y gráficos
- **Exportación de datos**: Excel y PDF
- **Cambio de estados**: Flujo de trabajo completo
- **Visualización de detalles**: Vista completa con fotos
- **Eliminación segura**: Con confirmación y validaciones

## 🆘 Solución de Problemas

### Si no ves la página:
1. Verifica que el frontend esté corriendo en puerto 5173
2. Verifica que el backend esté corriendo en puerto 3001
3. Revisa la consola del navegador para errores

### Si el login no funciona:
1. Verifica las credenciales: `admin` / `admin123`
2. Revisa la consola del navegador
3. Verifica que el backend esté respondiendo

### Si hay errores en el panel admin:
1. Verifica que estés autenticado
2. Revisa la consola del navegador
3. Verifica la conexión con el backend

## 📊 Base de Datos de Prueba

El sistema tiene 8 avisos de prueba con:
- **Personal dinámico**: 10 técnicos y 10 ayudantes cargados desde archivo JSON
- **Nombres completos**: Sebastián Adonis Bueno Yáñez, Franko Lear Cubillos Guerrero, etc.
- **Diferentes estados**: pendiente, en_proceso, completado, revisado
- **Algunas fotos asociadas**
- **Datos de geolocalización** en algunos casos

### 👥 Personal Disponible:
Los nombres de técnicos y ayudantes ahora se cargan dinámicamente desde el archivo `backend/data/personal.json`, permitiendo:
- **Actualización fácil** del personal sin modificar código
- **Nombres completos** en lugar de nombres cortos
- **Control de personal activo/inactivo**
- **Especialidades por persona**

¡Todo está listo para probar! 🚀