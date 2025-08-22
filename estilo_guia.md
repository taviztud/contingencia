# Guía de Estilo MD3-Pastel

## Introducción
Este documento describe el sistema de diseño MD3-Pastel utilizado en el proyecto, basado en Material Design 3 con una paleta de colores personalizada y tokens de diseño específicos.

## Filosofía de Diseño

### Principios Fundamentales
- **Material Design 3**: Base del sistema con tokens semánticos
- **Paleta Pastel**: Colores suaves y profesionales
- **Tipografía Compacta**: Tamaños reducidos (≤ 0.90rem) para densidad visual
- **Consistencia**: Variables CSS para mantener coherencia visual
- **Accesibilidad**: Contrastes apropiados y navegación por teclado

### Características Distintivas
- Fuente base: **0.84rem** (más compacta que Material estándar)
- Border radius predominante: **12px** (más redondeado)
- Elevaciones sutiles con transparencias graduales
- Sistema de spacing basado en múltiplos de 4px

## Sistema de Colores

### Colores Principales

#### Primary (Azul marca)
```css
--md-color-primary: #274C77;           /* Color principal de marca */
--md-color-primary-cont: #D7E2F2;      /* Container primary */
--md-on-primary: #FFFFFF;              /* Texto sobre primary */
--md-on-primary-cont: #0E243B;         /* Texto sobre primary container */
```

#### Secondary (Naranja marca)
```css
--md-color-secondary: #F4A261;         /* Color secundario complementario */
--md-color-secondary-cont: #FFE8D3;    /* Container secondary */
--md-on-secondary: #1E293B;            /* Texto sobre secondary */
--md-on-secondary-cont: #3A2412;       /* Texto sobre secondary container */
```

#### Tertiary (Azul de apoyo)
```css
--md-color-tertiary: #4B74A6;          /* Color terciario para información */
--md-color-tertiary-cont: #D6E4F4;     /* Container tertiary */
--md-on-tertiary: #FFFFFF;             /* Texto sobre tertiary */
--md-on-tertiary-cont: #0E243B;        /* Texto sobre tertiary container */
```

### Colores de Superficie

#### Backgrounds y Surfaces
```css
--md-color-surface: #FFFFFF;           /* Superficie principal */
--md-color-surface-var: #EDEFF5;       /* Superficie variante */
--md-color-bg: #f4f6f9;               /* Background general */
```

#### Surface Containers (Jerarquía de elevación)
```css
--md-sys-color-surface-container-lowest: #FFFFFF;    /* Nivel más bajo */
--md-sys-color-surface-container-low: #F8F9FA;       /* Nivel bajo */
--md-sys-color-surface-container: #EDEFF5;           /* Nivel medio */
--md-sys-color-surface-container-high: #E9ECEF;      /* Nivel alto */
--md-sys-color-surface-container-highest: #DEE2E6;   /* Nivel más alto */
```

### Colores de Estado
```css
--md-color-error: #f44336;             /* Error/peligro */
--md-color-success: #4caf50;           /* Éxito/confirmación */
--md-color-warning: #ff9800;           /* Advertencia */
--md-color-info: #4B74A6;             /* Información */
```

### Colores de Contorno
```css
--md-outline: #C9D3E1;                 /* Bordes principales */
--md-outline-variant: #E3EAF3;         /* Bordes secundarios */
--md-divider: #E3EAF3;                 /* Divisores */
```

## Tipografía

### Stack de Fuentes
```css
font-family: Inter, Roboto, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial;
```

### Escalas Tipográficas
```css
--font-base: 0.84rem;      /* Tamaño base del sistema */
--fs-h: 0.9rem;           /* Headings (h1-h6) */
--fs-body1: 0.84rem;      /* Cuerpo principal */
--fs-body2: 0.80rem;      /* Cuerpo secundario */
```

### Clases Tipográficas

#### Headings Compactos
```css
.h1, .h2, .h3, .h4, .h5, .h6 {
  font-size: var(--fs-h);        /* 0.9rem - más compacto */
  font-weight: 400;              /* Regular por defecto */
  margin: 0;
}
```

#### MD3 Typography System
```css
.md-title-large    /* 0.9rem, weight 700 */
.md-title-medium   /* 0.9rem, weight 500 */
.md-body-large     /* 0.84rem, weight 400 */
.md-body-medium    /* 0.80rem, weight 400 */
.caption           /* 0.75rem, color variant */
```

## Espaciado y Layout

### Sistema de Spacing
```css
--spacing-xs: 4px;     /* Extra small */
--spacing-sm: 8px;     /* Small */
--spacing-md: 12px;    /* Medium */
--spacing-lg: 16px;    /* Large */
--spacing-xl: 24px;    /* Extra large */
```

### Border Radius
```css
--radius-sm: 4px;      /* Sutil */
--radius-md: 8px;      /* Estándar */
--radius-lg: 12px;     /* Predominante en el sistema */
--radius-xl: 16px;     /* Destacado */
```

### Container Principal
```css
.container {
  max-width: 1280px;    /* Ancho máximo */
  margin: 0 auto;       /* Centrado */
  padding: 0 24px;      /* Padding lateral */
}
```

## Componentes Base

### Paper/Card
```css
.paper {
  background: var(--md-sys-color-surface);
  border-radius: 12px;               /* Redondeado característico */
  box-shadow: var(--elev-1);         /* Elevación sutil */
  padding: 24px;
  transition: .3s;
}

.paper:hover {
  box-shadow: var(--elev-3);         /* Elevación en hover */
}
```

### Buttons

#### Button Contained (Principal)
```css
.btn-contained {
  background: var(--md-sys-color-primary);
  color: var(--md-on-primary);
  box-shadow: var(--elev-2);
  border-radius: 20px;               /* Muy redondeado */
  height: 34px;                      /* Compacto */
  padding: 0 14px;
}
```

#### Button Outlined
```css
.btn-outlined {
  background: transparent;
  color: var(--md-sys-color-primary);
  border: 1px solid var(--md-outline);
}
```

#### Button Text
```css
.btn-text {
  background: transparent;
  color: var(--md-sys-color-primary);
}

.btn-text:hover {
  background: color-mix(in oklab, var(--md-color-primary) 6%, transparent);
}
```

### Chips
```css
.chip {
  height: 28px;                      /* Compacto */
  border-radius: 14px;               /* Muy redondeado */
  padding: 0 12px;
  font-size: 0.82rem;               /* Ligeramente menor que body */
}
```

### Input Fields
```css
.field {
  border: 1px solid var(--md-outline);
  border-radius: 6px;                /* Menos redondeado que botones */
  padding: 8px 12px;
  background: var(--md-sys-color-surface);
  transition: all .2s ease;
}

.field:focus {
  border-color: var(--md-color-primary);
  box-shadow: 0 0 0 2px var(--md-outline-variant);
}
```

## Sistema de Elevaciones

### Sombras Graduales
```css
--elev-1: 0 2px 1px -1px rgba(0,0,0,.2), 0 1px 1px 0 rgba(0,0,0,.14), 0 1px 3px 0 rgba(0,0,0,.12);
--elev-2: 0 3px 3px -2px rgba(0,0,0,.2), 0 3px 4px 0 rgba(0,0,0,.14), 0 1px 8px 0 rgba(0,0,0,.12);
--elev-3: 0 3px 5px -1px rgba(0,0,0,.2), 0 6px 10px 0 rgba(0,0,0,.14), 0 1px 18px 0 rgba(0,0,0,.12);
--elev-4: 0 5px 5px -3px rgba(0,0,0,.2), 0 8px 10px 1px rgba(0,0,0,.14), 0 3px 14px 2px rgba(0,0,0,.12);
```

### Uso de Elevaciones
- **elev-1**: Cards, papers en estado normal
- **elev-2**: Buttons, elementos interactivos
- **elev-3**: Cards en hover, elementos destacados  
- **elev-4**: Buttons en hover, modales

## Sistema de Grid

### Grid Responsivo
```css
.grid {
  display: grid;
  gap: 16px;                    /* Gap consistente */
}

.grid.c2 { grid-template-columns: repeat(2, 1fr); }
.grid.c3 { grid-template-columns: repeat(3, 1fr); }
.grid.c4 { grid-template-columns: repeat(4, 1fr); }
```

### Breakpoints
```css
@media(max-width: 960px) {
  .grid.c3, .grid.c4 { 
    grid-template-columns: repeat(2, 1fr); 
  }
}

@media(max-width: 600px) {
  .grid.c2, .grid.c3, .grid.c4 { 
    grid-template-columns: 1fr; 
  }
}
```

## Sistema de Íconos

### Tamaños de Íconos
```css
--icon-size-xs: 12px;
--icon-size-sm: 14px;
--icon-size-md: 16px;          /* Tamaño base */
--icon-size-lg: 18px;
--icon-size-xl: 20px;
--icon-size-2xl: 24px;
```

### Clases Utility
```css
.icon-xs, .icon-sm, .icon-md, .icon-lg, .icon-xl, .icon-2xl
```

## AppBar/Header

### Estructura del Header
```css
.appbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--md-color-primary);
  color: var(--md-on-primary);
  box-shadow: var(--elev-1);
}

.dashboard-header .header-content {
  max-width: 1280px;           /* Misma que container */
  margin: 0 auto;
  padding: 8px 24px;           /* Padding compacto */
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
```

## Tabs

### Estructura de Tabs
```css
.tabs {
  display: flex;
  border-bottom: 1px solid var(--md-divider);
  margin: 0 0 16px;
  position: relative;
}

.tab {
  padding: 10px 20px;
  font-size: 12px;              /* Pequeño y condensado */
  font-weight: 700;
  letter-spacing: .5px;
  text-transform: uppercase;    /* Característico MD3 */
}

.tab.active {
  color: var(--md-sys-color-primary);
}
```

## Sistema de Toast/Notifications

### Toast Containers con Color-Mix
```css
--md-toast-success-container: color-mix(in srgb, var(--md-color-success) 12%, var(--md-sys-color-surface));
--md-toast-error-container: color-mix(in srgb, var(--md-color-error) 12%, var(--md-sys-color-surface));
--md-toast-warning-container: color-mix(in srgb, var(--md-color-warning) 12%, var(--md-sys-color-surface));
--md-toast-info-container: color-mix(in srgb, var(--md-color-info) 12%, var(--md-sys-color-surface));
```

### Propiedades del Toast
```css
--md-toast-elevation: 0 4px 8px rgba(0, 0, 0, 0.12), 0 2px 4px rgba(0, 0, 0, 0.08);
--md-toast-border-radius: 12px;        /* Consistente con el sistema */
--md-toast-transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
```

## Tables

### Estructura de Tablas
```css
th {
  padding: 12px 16px;
  background: var(--md-surface-container-high);
  border-bottom: 2px solid var(--md-divider);
  font-size: 12px;              /* Compacto */
}

td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--md-outline-variant);
  font-size: 12px;
}

tbody tr:hover {
  background: var(--md-surface-container-low);
}

tbody tr:nth-child(even) {
  background: var(--md-surface-container-lowest);
}
```

## Utilidades CSS

### Flexbox Utilities
```css
.flex                    /* display: flex */
.flex-center            /* flex + center alignment */
.flex-between           /* flex + space-between */
.flex-start             /* flex + flex-start */
.flex-end               /* flex + flex-end */
.flex-col               /* flex-direction: column */
.items-center           /* align-items: center */
```

### Gap Utilities
```css
.gap-1                  /* gap: 4px */
.gap-2                  /* gap: 8px */
.gap-3                  /* gap: 12px */
.gap-4                  /* gap: 16px */
```

### Text Color Utilities
```css
.text-on-surface-variant
.text-primary
.text-tertiary  
.text-error
```

### Surface Utilities
```css
.surface-container
.surface-container-high
.surface-container-highest
```

## Especificaciones de Componentes Avanzados

### Progress Bar
```css
.progress-bar {
  width: 100%;
  background: var(--md-sys-color-outline-variant);
  border-radius: 8px;
  height: 8px;                  /* Delgado y elegante */
}

.progress-fill {
  height: 100%;
  min-width: 2px;               /* Mínimo visible */
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Horizontal Bar Charts
```css
.horizontal-bar-container {
  padding: var(--spacing-lg) 0;
}

.horizontal-bar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-xs);
}

.horizontal-bar-value {
  font-weight: 700;
  min-width: 60px;              /* Ancho consistente */
  text-align: right;
}
```

## Mejores Prácticas

### Uso de Variables CSS
1. **Siempre usar tokens semánticos**: `var(--md-sys-color-primary)` en lugar de valores hex
2. **Mantener jerarquía de surface containers**: lowest → low → normal → high → highest
3. **Usar color-mix para transparencias**: `color-mix(in srgb, color 12%, transparent)`
4. **Aplicar transiciones consistentes**: `.3s` para elementos grandes, `.2s` para interacciones

### Patrones de Diseño
1. **Border radius predominante**: 12px para elementos principales
2. **Padding interno estándar**: 24px para containers, 12px para elementos compactos  
3. **Gap estándar**: 16px para grid, 12px para elementos relacionados
4. **Elevación progresiva**: hover states siempre incrementan la elevación

### Responsive Design
1. **Mobile first**: Partir de 1 columna, expandir hacia desktop
2. **Breakpoints**: 600px (mobile), 960px (tablet), 1280px (desktop)
3. **Grid adaptable**: c4 → c2 → c1 según viewport

### Accesibilidad
1. **Focus visible**: `outline: 2px solid var(--md-outline)`
2. **Contraste mínimo**: Cumplir WCAG AA
3. **Texto alternativo**: Para todos los elementos visuales
4. **Navegación por teclado**: Support para tab navigation

## Implementación

### Estructura de Archivos Recomendada
```
src/
  design/
    tokens/
      light.css          # Tokens principales (este archivo)
      dark.css           # Tokens para modo oscuro (futuro)
    components/
      buttons.css        # Estilos específicos de botones
      forms.css          # Estilos de formularios  
      layout.css         # Layouts y containers
    utilities/
      spacing.css        # Utilidades de spacing
      typography.css     # Utilidades tipográficas
      colors.css         # Utilidades de color
```

### Orden de Importación CSS
1. **Tokens/variables** (light.css)
2. **Reset y base**
3. **Layout y containers**
4. **Componentes**  
5. **Utilidades**
6. **Overrides específicos**

## Conclusión

Este sistema de diseño MD3-Pastel proporciona una base sólida y consistente para interfaces modernas, combinando la robustez de Material Design 3 con una identidad visual única caracterizada por:

- **Tipografía compacta** para mayor densidad de información
- **Paleta de colores profesional** con azules y naranjas complementarios  
- **Componentes redondeados** (12px radius predominante)
- **Sistema de spacing rítmico** basado en múltiplos de 4px
- **Elevaciones sutiles** para jerarquía visual clara

La implementación mediante Custom Properties (CSS Variables) permite fácil mantenimiento y posible extensión hacia temas oscuros o variantes de marca.