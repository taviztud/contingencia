Auditoría de estilos y referencias rotas

- Base de estilos: `frontend/src/design/tokens/light.css` + `frontend/src/index.css` (CSS variables y utilidades), tema MUI en `frontend/src/utils/theme.js`. Se detecta `frontend/src/design/tokens/mui-override.css` no importado.

Hallazgos principales

- Archivo no aplicado: `frontend/src/design/tokens/mui-override.css` no está importado en ningún sitio, por lo que sus overrides para MUI no tienen efecto.
- Clases CSS sin uso (definidas pero no referenciadas en JSX): `.appbar`, `.btn`, `.btn-contained`, `.btn-outlined`, `.btn-text`, `.chip`, `.chip-filled`, `.chip-outlined`, `.tabs`, `.tab`, `.tab-indicator`, `.field`, `.grid`, `.grid.c2/.c3/.c4`, `.h1`–`.h6`, `.md-title-large`, `.md-title-medium`, `.paper`, `.container`, `.surface-container*`. Solo `app` se usa (en `App.jsx`).
- AppBar sin vincular a su estilo: `Navigation.jsx` usa `<AppBar/>` de MUI; las reglas de `.appbar` en `light.css` no se aplican porque no se añade esa clase al componente.
- Botones sin vincular a clases utilitarias: en todo el proyecto se usan `<Button/>` de MUI; no hay uso de `.btn*` definidas en `light.css`, por lo que esas clases están huérfanas.
- Tipografía inconsistente en el tema:
  - `MuiTypography.styleOverrides.body2` usa `typography.fontSize.body1` (debería usar `body2`).
  - No hay overrides explícitos para `subtitle2` ni `caption` en `MuiTypography`; muchos componentes usan `subtitle2/caption` y heredan tamaños por defecto de MUI (no necesariamente alineados a tokens).
  - `typography.subtitle1` está configurado con tamaño de `heading` (puede ser intencional, pero difiere de lo esperado para subtítulos en tokens).
  - `typography.allVariants` fija `fontSize` a `heading` para todas las variantes; esto obliga a corregir a mano cada variante y es propenso a desalineaciones.
- Duplicidad de fuentes de verdad: los mismos conceptos (colores, elevaciones, tipografías) existen como variables CSS en `light.css` y como tokens JS en `tokens.js`. Esto puede provocar divergencias con el tiempo si no se mantiene sincronizado.

Referencias y ubicaciones relevantes

- CSS importado globalmente: `frontend/src/main.jsx` importa `./design/tokens/light.css` y `./index.css`. No importa `mui-override.css`.
- Único `className` encontrado: `frontend/src/App.jsx` usa `className="app"`.
- Uso de variantes de tipografía en MUI (ejemplos): `PanelAdmin.jsx`, `FormularioAviso.jsx`, `LoginForm.jsx`, `ExportTools.jsx`, `PhotoGallery.jsx`, `Navigation.jsx`, `DeleteConfirmDialog.jsx` utilizan `h4`, `h6`, `body1`, `body2`, `subtitle1`, `subtitle2`, `caption`.

Sugerencias de corrección

- Unificar estrategia de estilos MUI:
  - Opción A (recomendada): mantener `frontend/src/utils/theme.js` como única fuente para overrides y eliminar `frontend/src/design/tokens/mui-override.css` para evitar estilos muertos/duplicados.
  - Opción B: si se prefiere CSS, importar `mui-override.css` en `frontend/src/main.jsx` justo después de `light.css` y eliminar los overrides redundantes del tema.
- Tipografía en el tema:
  - Ajustar `MuiTypography.styleOverrides.body2` para usar `typography.fontSize.body2`.
  - Añadir overrides para `subtitle2` y `caption` en `MuiTypography` conforme a `tokens.typography.fontSize` y `fontWeight`.
  - Evaluar remover `typography.allVariants.fontSize` para evitar que variantes no definidas queden con tamaño de `heading` por defecto.
- AppBar: si se desean las reglas de `.appbar` de `light.css`, añadir `className="appbar"` al `AppBar` o mover dichas reglas a `MuiAppBar/MuiToolbar` dentro del tema para consistencia.
- Limpieza de CSS: eliminar las clases utilitarias no usadas (`.btn*`, `.chip*`, `.tabs*`, `.field`, `.grid*`, tipografías `.h*`, `.md-title-*`, `.paper`, `.container`) o documentar dónde y cómo deben usarse si se van a adoptar.
- Reseteo de `button` en `index.css`: válido con MUI (por especificidad), pero si se agregan `<button>` nativos, considerar una clase específica para no afectar componentes no-MUI.

Checklist de acciones propuestas

- [ ] Decidir A/B sobre `mui-override.css` (eliminar o importar).
- [ ] Corregir `MuiTypography.styleOverrides.body2` a `body2`.
- [ ] Añadir `subtitle2` y `caption` al tema con tamaños de tokens.
- [ ] Revisar/remover `typography.allVariants.fontSize`.
- [ ] Vincular `.appbar` (o migrar a overrides de MUI) si se requiere ese look.
- [ ] Depurar clases CSS no utilizadas en `light.css`.

Notas

- No se hallaron `className` inexistentes en JSX; la mayor parte del UI usa `sx` y componentes MUI.
- La importación de fuentes de Google se hace en `light.css`; si se migra 100% a tokens JS, considerar inyectar variables CSS desde `tokens.js` o mantener `light.css` como capa base.

