# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Contingencia** is a work order management system accessible at `www.marpaldi.cl/contingencia`. The system consists of a React frontend for form submission and a planned Node.js backend with MariaDB database for managing work reports (avisos).

## Architecture

### Frontend (Currently Implemented)
- **Framework**: React with Material UI (MUI v5)
- **Theme**: Primary color `#274C77`, background `#f3f7fd`
- **Typography**: All text ≤ 0.90rem, helper text 0.80rem
- **Main Component**: Single-page form in `demo.jsx` for work order submission

### Backend (Planned - Not Yet Implemented)
- **Framework**: Node.js with Express
- **Base Path**: `/contingencia`
- **File Uploads**: Multer middleware for photo handling
- **Storage**: Photos stored in `/contingencia/uploads/avisos/[id]/`

### Database Schema (Planned - MariaDB)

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
- `created_at` (timestamp)

**fotos** table:
- `id` (PK, autoincrement)
- `aviso_id` (FK → avisos.id)
- `tipo` (enum: 'fachada', 'trabajo', 'poste', 'otras')
- `archivo` (varchar) - File name
- `uploaded_at` (timestamp)

## Form Data Structure

The main form captures:
- **Required fields**: aviso, fechaInicio, horaTermino, despachador, tecnico, ayudante, materiales, trabajo
- **Optional fields**: atendidoPor, direccion
- **Photo categories**: fachada (required), trabajo (required), poste (optional), otras (optional)
- **Pre-defined options**: TECNICOS = ["Ángel", "Sebastián", "Franko"], AYUDANTES = ["Luis", "Diego", "Aaron"]

## Planned API Endpoints

- `POST /contingencia/api/avisos` - Create work order with photos
- `GET /contingencia/api/avisos` - List work orders
- `GET /contingencia/api/avisos/:id` - Get work order details
- `DELETE /contingencia/api/avisos/:id` - Delete work order

## Development Notes

- Current codebase contains only frontend demo (`demo.jsx`) and project specification (`prompt.md`)
- Backend, database, and administrative interface are specified but not yet implemented
- Form validation enforces required fields and mandatory photo uploads
- Photo handling currently simulates file upload (stores names only)