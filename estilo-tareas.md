# Revisión de Estilo y Tareas

## Alcance
Auditoría de estilos en frontend (`frontend/src`) para asegurar que todo el look&feel se controle desde `src/design/` (tokens y overrides), eliminando estilos hardcodeados y redundancias.

## Hallazgos clave
- Fuera de `design` (hardcodeado)
  - `components/PhotoGallery.jsx`: `backgroundColor: 'rgba(255,255,255,0.9)'` (2 usos). Debe usar token (p. ej. `var(--md-sys-color-surface-container-highest)` con opacidad).
  - `pages/PanelAdmin.jsx`: múltiples `style={{ width: 'X%' }}` en `TableCell`. Mover a `sx` con breakpoints o a clases en `design`.
  - `App.jsx`: `className="flex-center"` no existe en CSS; además `style={{ minHeight: '50vh' }}`. Unificar con `sx` + utilidades en `design`.
  - `components/DeleteConfirmDialog.jsx`: `backgroundColor: 'grey.50'`, `borderColor: 'grey.200'`. Usar tokens de superficie/outline en lugar de escala MUI por defecto.
  - `components/EstadoSelector.jsx`: usa `bgcolor: 'primary.light'` (ok si el tema mapea tokens; hoy hay doble fuente de verdad, ver abajo).
- CSS redundante/no usado
  - `src/App.css` no se importa en ningún lugar (clases `logo`, `card`, etc.). Puede eliminarse.
  - `index.css` define fallback `#274C77` en `outline`; mantener, pero preferir siempre variables de `design`.
- Doble fuente de verdad (tokens vs tema)
  - `design/tokens/light.css` define colores/espaciados; `utils/theme.js` define `palette` y tipografías con hex (#274C77, #f3f7fd). Riesgo de deriva.
  - `design/tokens/mui-override.css` usa selectores de clase `.Mui*` (frágil). Preferir `theme.components.*.styleOverrides` con valores que referencien tokens.

## Propuestas de mejora
- Unificar tokens y tema
  - Crear `design/tokens/tokens.js` exportando los mismos valores que `light.css` (o adoptar `CssVarsProvider` de MUI) y mapear `theme.palette` a esos tokens.
  - Sustituir hex en `utils/theme.js` por referencias a tokens (directamente o vía CSS vars).
- Sustituir hardcodes
  - Reemplazar `rgba(255,255,255,0.9)` por `backgroundColor: 'color-mix(in srgb, var(--md-sys-color-surface) 90%, transparent)'` o por `theme => ({ backgroundColor: alpha(theme.palette.background.paper, 0.9) })`.
  - Cambiar `grey.50/200` por `var(--md-sys-color-surface-container)` y `var(--md-outline)`.
  - Migrar `style={{ width: 'X%' }}` a `sx={{ width: { xs: 'auto', md: '12%' } }}` o definir clases utilitarias en `design`.
- Limpieza
  - Eliminar `src/App.css` si no se usa.
  - Añadir utilidades en `design` (p. ej. `.flex-center { display:grid; place-items:center; }`) y usarlas en lugar de clases inexistentes.
- Overrides MUI
  - Mover reglas de `mui-override.css` a `theme.components` (MuiButton, MuiTypography, etc.), usando tokens para colores/espaciados.

## Ejemplos de cambios
- PhotoGallery (overlay):
  - Antes: `sx={{ backgroundColor: 'rgba(255,255,255,0.9)' }}`
  - Después: `sx={{ backgroundColor: 'color-mix(in srgb, var(--md-sys-color-surface) 90%, transparent)' }}` o `theme => ({ backgroundColor: alpha(theme.palette.background.paper, 0.9) })`
- DeleteConfirmDialog (panel de datos):
  - `bgcolor: 'grey.50'` → `bgcolor: 'var(--md-sys-color-surface-container)'`
  - `borderColor: 'grey.200'` → `borderColor: 'var(--md-outline)'`
- PanelAdmin (anchos de columnas):
  - `style={{ width: '12%' }}` → `sx={{ width: { sm: 'auto', md: '12%' } }}`
- Tema MUI (palette): mapear a tokens de `design` en lugar de hex.

## Plan de tareas
1. Eliminar `src/App.css` y referencias asociadas. (impacto: bajo)
2. Agregar utilidades CSS a `design` (`flex-center`, helpers de spacing si aplica) y usarlas en `App.jsx`/otros. (bajo)
3. Sustituir hardcodes detectados en `PhotoGallery.jsx`, `DeleteConfirmDialog.jsx`, `PanelAdmin.jsx`. (medio)
4. Unificar tokens y tema: crear `design/tokens/tokens.js` y ajustar `utils/theme.js` + mover overrides de `mui-override.css` al tema. (medio)
5. Pasada global: buscar `style={{` y `rgba(` y reemplazar por `sx` + tokens. (medio)

## Checklist
- [ ] No quedan colores/espaciados hardcodeados fuera de `design`.
- [ ] `theme.palette` y `typography` referencian tokens de `design`.
- [ ] Overrides de MUI aplicados vía `theme.components.*`.
- [ ] `App.css` eliminado y `flex-center` definido en `design` o sustituido por `sx`.
- [ ] Columnas de tablas usan `sx`/breakpoints en lugar de `style` fijo.
