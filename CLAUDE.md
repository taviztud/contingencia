# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Contingencia** is a work order management system accessible at `www.marpaldi.cl/contingencia`. The system consists of a React frontend for form submission and a Node.js backend with SQLite database for managing work reports (avisos).

## Architecture

### Frontend (Fully Implemented)
- **Framework**: React v19 with Vite v7 and Material UI v7
- **Theme**: Primary color `#274C77`, background `#f3f7fd`
- **Typography**: All text ≤ 0.90rem, helper text 0.80rem
- **Port**: http://localhost:5173 (dev server)
- **Main Components**: 
  - `FormularioAvisoSimple.jsx` - Work order submission form
  - `PanelAdmin.jsx` - Administrative dashboard
  - `PhotoUpload.jsx` - Photo upload component
- **Features**:
  - GPS extraction from EXIF data using `exifr` library
  - Photo categorization (fachada, trabajo, poste, otras)
  - Form validation and error handling
  - Real-time status feedback

### Backend (Fully Implemented)
- **Framework**: Node.js with Express v5
- **Port**: 3001 (production server)
- **Base Path**: `/contingencia/api`
- **File Uploads**: Multer v2 middleware for photo handling
- **Storage**: Photos stored in `/uploads/avisos/[id]/[tipo]/`
- **Security**: CORS, Helmet, file validation, size limits

### Database Schema (Implemented - SQLite)

**avisos** table:
- `id` (PK, autoincrement)
- `aviso` (varchar) - Work order number
- `fecha_inicio` (datetime) - Start date/time
- `hora_termino` (time) - End time
- `despachador` (varchar) - Dispatcher
- `tecnico` (varchar) - Technician
- `ayudante` (varchar) - Assistant
- `atendido_por` (varchar, nullable) - Who attended on site
- `direccion` (varchar, nullable) - Address
- `materiales` (text) - Materials used
- `trabajo` (text) - Work performed
- `latitud` (decimal) - GPS latitude
- `longitud` (decimal) - GPS longitude
- `geolocalizacion_fuente` (text) - GPS source ('foto', 'manual')
- `estado` (text) - Status ('pendiente', 'en_proceso', 'completado', 'revisado')
- `created_at` (timestamp)
- `updated_at` (timestamp)

**fotos** table:
- `id` (PK, autoincrement)
- `aviso_id` (FK → avisos.id)
- `tipo` (enum: 'fachada', 'trabajo', 'poste', 'otras')
- `archivo` (varchar) - File name
- `archivo_original` (varchar) - Original file name
- `tamaño_bytes` (integer) - File size
- `tiene_gps` (boolean) - Has GPS data
- `uploaded_at` (timestamp)

## Form Data Structure

The main form captures:
- **Required fields**: aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, materiales, trabajo
- **Optional fields**: atendidoPor, direccion
- **Photo categories**: fachada (required), trabajo (required), poste (optional), otras (optional)
- **Pre-defined options**: TECNICOS = ["Ángel", "Sebastián", "Franko"], AYUDANTES = ["Luis", "Diego", "Aaron"]

## Implemented API Endpoints

- `POST /contingencia/api/avisos` - Create work order with photos (multipart/form-data or JSON)
- `GET /contingencia/api/avisos` - List work orders with optional filters
- `GET /contingencia/api/health` - Health check endpoint

## Planned API Endpoints

- `GET /contingencia/api/avisos/:id` - Get work order details
- `PUT /contingencia/api/avisos/:id/estado` - Update work order status
- `DELETE /contingencia/api/avisos/:id` - Delete work order

## Current Implementation Status

### ✅ Completed Features
- **Full-stack application**: React frontend + Node.js backend + SQLite database
- **Photo Upload System**: Real file upload with multer, organized by aviso ID and photo type
- **GPS Extraction**: Automatic extraction of GPS coordinates from photo EXIF data
- **Form Validation**: Complete validation for required fields and mandatory photos
- **Database**: SQLite with proper schema, foreign keys, and sample data
- **Admin Panel**: Basic administrative interface for viewing work orders
- **API Layer**: RESTful API with proper error handling and CORS configuration

### 🔄 Current Server Status
- Backend server running on port 3001
- Frontend dev server available on port 5173
- Database contains sample data and real work orders
- Photo uploads working with organized file structure

### 📁 Project Structure
```
/backend/
  ├── config/database-sqlite.js     # SQLite connection and schema
  ├── controllers/                  # Business logic controllers
  ├── middleware/                   # Upload and validation middleware
  ├── routes/                       # API route definitions
  ├── data/contingencia.db          # SQLite database file
  └── server-simple.js              # Main server file

/frontend/
  ├── src/
  │   ├── components/               # Reusable UI components
  │   ├── hooks/                    # Custom React hooks
  │   ├── pages/                    # Main page components
  │   ├── services/                 # API service layer
  │   └── utils/                    # Constants and utilities
  └── vite.config.js                # Vite configuration

/uploads/
  ├── avisos/[id]/[tipo]/          # Organized photo storage
  └── temp/                         # Temporary upload directory
```

## Development Commands

### Backend
```bash
cd backend
npm run dev    # Start with nodemon
npm start      # Start production server
```

### Frontend
```bash
cd frontend
npm run dev    # Start Vite dev server
npm run build  # Build for production
npm run lint   # Run ESLint
```

## Key Features Working

1. **Form Submission**: Complete work order form with validation
2. **Photo Upload**: Multi-category photo upload with preview
3. **GPS Extraction**: Automatic GPS coordinate extraction from photos
4. **Database Storage**: Persistent storage in SQLite with proper relationships
5. **Admin Dashboard**: View and filter work orders
6. **File Organization**: Photos organized by work order ID and type
7. **Error Handling**: Comprehensive error handling across the stack

## Next Development Priorities

1. **Individual work order details view** in admin panel
2. **Work order status management** (change status workflow)
3. **Enhanced filtering and search** in admin panel
4. **Photo gallery viewer** for work order details
5. **Export functionality** for reports
6. **Authentication system** for admin access
7. **Production deployment** configuration

## Dependencies

### Backend Key Dependencies
- express: ^5.1.0
- multer: ^2.0.2
- sqlite3: ^5.1.7
- cors: ^2.8.5
- helmet: ^8.1.0

### Frontend Key Dependencies
- react: ^19.1.1
- @mui/material: ^7.3.1
- exifr: ^7.1.3
- react-router-dom: ^7.8.1
- vite: ^7.1.2

# important-instruction-reminders
Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
ALWAYS prefer editing an existing file to creating a new one.
NEVER proactively create documentation files (*.md) or README files. Only create documentation files if explicitly requested by the User.

      
      IMPORTANT: this context may or may not be relevant to your tasks. You should not respond to this context unless it is highly relevant to your task.