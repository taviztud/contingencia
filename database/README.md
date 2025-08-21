# Scripts de Base de Datos - Sistema Contingencia

## Orden de Ejecución

Ejecutar los scripts en el siguiente orden:

### 1. Crear Base de Datos
```sql
mysql -u root -p < 01_create_database.sql
```

### 2. Crear Tablas
```sql
mysql -u root -p < 02_create_tables.sql
```

### 3. Insertar Datos de Prueba (Opcional)
```sql
mysql -u root -p < 03_insert_test_data.sql
```

## Conexión desde la Aplicación

Crear archivo `.env` en el directorio `/backend` basado en `.env.example`:

```bash
DB_HOST=localhost
DB_PORT=3306
DB_NAME=contingencia
DB_USER=root
DB_PASSWORD=tu_password_aqui
```

## Verificar Instalación

```sql
USE contingencia;
SHOW TABLES;
SELECT COUNT(*) FROM avisos;
SELECT COUNT(*) FROM fotos;
```

## Estructura de Tablas

### avisos
- Información principal del aviso de trabajo
- Campos de geolocalización (latitud, longitud)
- Control de estados (pendiente → en_proceso → completado → revisado)

### fotos  
- Archivos asociados a cada aviso
- Organizados por tipo (fachada, trabajo, poste, otras)
- Metadatos de archivos

### usuarios
- Cuentas para panel administrativo
- Roles: admin, viewer