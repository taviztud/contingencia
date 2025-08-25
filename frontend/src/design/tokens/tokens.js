// Unified design tokens for Contingencia app
// Single source of truth for colors, typography, spacing, etc.

export const tokens = {
  // === PRIMARY COLORS === 
  colors: {
    primary: {
      main: '#274C77',
      container: '#D7E2F2',
      onMain: '#FFFFFF',
      onContainer: '#0E243B',
    },
    
    // === SECONDARY COLORS ===
    secondary: {
      main: '#F4A261',
      container: '#FFE8D3',
      onMain: '#1E293B',
      onContainer: '#3A2412',
    },
    
    // === TERTIARY COLORS ===
    tertiary: {
      main: '#4B74A6',
      container: '#D6E4F4',
      onMain: '#FFFFFF',
      onContainer: '#0E243B',
    },
    
    // === SURFACE/BACKGROUND ===
    surface: {
      main: '#FFFFFF',
      variant: '#EDEFF5',
      background: '#f4f6f9',
      containerLowest: '#FFFFFF',
      containerLow: '#F8F9FA',
      container: '#EDEFF5',
      containerHigh: '#E9ECEF',
      containerHighest: '#DEE2E6',
      onMain: 'rgba(0,0,0,.87)',
      onVariant: '#6C757D',
    },
    
    // === STATE COLORS ===
    error: {
      main: '#f44336',
      container: '#FFEBEE',
      onMain: '#FFFFFF',
      onContainer: '#B71C1C',
    },
    
    success: {
      main: '#4caf50',
      container: '#E8F5E8',
      onMain: '#FFFFFF',
      onContainer: '#1B5E1F',
    },
    
    warning: {
      main: '#ff9800',
      container: '#FFF3E0',
      onMain: '#FFFFFF',
      onContainer: '#E65100',
    },
    
    info: {
      main: '#4B74A6',
      container: '#E3F2FD',
      onMain: '#FFFFFF',
      onContainer: '#0D47A1',
    },
    
    // === OUTLINE/BORDERS ===
    outline: {
      main: '#C9D3E1',
      variant: '#E3EAF3',
    },
    
    // === DIVIDER ===
    divider: '#E3EAF3',
  },
  
  // === TYPOGRAPHY ===
  typography: {
    fontSize: {
      base: '0.84rem',
      heading: '0.9rem',
      body1: '0.84rem',
      body2: '0.80rem',
      caption: '0.75rem',
    },
    
    fontWeight: {
      light: 300,
      regular: 400,
      medium: 500,
      bold: 700,
    },
    
    fontFamily: 'Inter, Roboto, system-ui, -apple-system, "Segoe UI", Helvetica, Arial',
  },
  
  // === SPACING ===
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    xxl: '32px',
  },
  
  // === BORDER RADIUS ===
  radius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    xxl: '20px',
  },
  
  // === ICON SIZES ===
  iconSize: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    xxl: '24px',
  },
  
  // === ELEVATIONS ===
  elevation: {
    1: '0 2px 1px -1px rgba(0,0,0,.2), 0 1px 1px 0 rgba(0,0,0,.14), 0 1px 3px 0 rgba(0,0,0,.12)',
    2: '0 3px 3px -2px rgba(0,0,0,.2), 0 3px 4px 0 rgba(0,0,0,.14), 0 1px 8px 0 rgba(0,0,0,.12)',
    3: '0 3px 5px -1px rgba(0,0,0,.2), 0 6px 10px 0 rgba(0,0,0,.14), 0 1px 18px 0 rgba(0,0,0,.12)',
    4: '0 5px 5px -3px rgba(0,0,0,.2), 0 8px 10px 1px rgba(0,0,0,.14), 0 3px 14px 2px rgba(0,0,0,.12)',
  },
};

// Export individual token categories for easier imports
export const { colors, typography, spacing, radius, iconSize, elevation } = tokens;

// CSS variable mappings for dynamic theme switching
export const cssVariables = {
  // Primary colors
  '--md-sys-color-primary': colors.primary.main,
  '--md-sys-color-on-primary': colors.primary.onMain,
  '--md-sys-color-primary-container': colors.primary.container,
  '--md-sys-color-on-primary-container': colors.primary.onContainer,
  
  // Secondary colors
  '--md-sys-color-secondary': colors.secondary.main,
  '--md-sys-color-on-secondary': colors.secondary.onMain,
  '--md-sys-color-secondary-container': colors.secondary.container,
  '--md-sys-color-on-secondary-container': colors.secondary.onContainer,
  
  // Tertiary colors
  '--md-sys-color-tertiary': colors.tertiary.main,
  '--md-sys-color-on-tertiary': colors.tertiary.onMain,
  '--md-sys-color-tertiary-container': colors.tertiary.container,
  '--md-sys-color-on-tertiary-container': colors.tertiary.onContainer,
  
  // Surface colors
  '--md-sys-color-background': colors.surface.background,
  '--md-sys-color-on-background': colors.surface.onMain,
  '--md-sys-color-surface': colors.surface.main,
  '--md-sys-color-on-surface': colors.surface.onMain,
  '--md-sys-color-surface-variant': colors.surface.variant,
  '--md-sys-color-on-surface-variant': colors.surface.onVariant,
  '--md-sys-color-surface-container-lowest': colors.surface.containerLowest,
  '--md-sys-color-surface-container-low': colors.surface.containerLow,
  '--md-sys-color-surface-container': colors.surface.container,
  '--md-sys-color-surface-container-high': colors.surface.containerHigh,
  '--md-sys-color-surface-container-highest': colors.surface.containerHighest,
  
  // State colors
  '--md-sys-color-error': colors.error.main,
  '--md-sys-color-on-error': colors.error.onMain,
  '--md-sys-color-error-container': colors.error.container,
  '--md-sys-color-on-error-container': colors.error.onContainer,
  
  // Outline colors
  '--md-sys-color-outline': colors.outline.main,
  '--md-sys-color-outline-variant': colors.outline.variant,
  
  // Divider
  '--md-divider': colors.divider,
  
  // Typography
  '--font-base': typography.fontSize.base,
  '--fs-h': typography.fontSize.heading,
  '--fs-body1': typography.fontSize.body1,
  '--fs-body2': typography.fontSize.body2,
  
  // Spacing
  '--spacing-xs': spacing.xs,
  '--spacing-sm': spacing.sm,
  '--spacing-md': spacing.md,
  '--spacing-lg': spacing.lg,
  '--spacing-xl': spacing.xl,
  
  // Border radius
  '--radius-sm': radius.sm,
  '--radius-md': radius.md,
  '--radius-lg': radius.lg,
  '--radius-xl': radius.xl,
  
  // Icons
  '--icon-size-xs': iconSize.xs,
  '--icon-size-sm': iconSize.sm,
  '--icon-size-md': iconSize.md,
  '--icon-size-lg': iconSize.lg,
  '--icon-size-xl': iconSize.xl,
  '--icon-size-2xl': iconSize.xxl,
  
  // Elevations
  '--elev-1': elevation[1],
  '--elev-2': elevation[2],
  '--elev-3': elevation[3],
  '--elev-4': elevation[4],
};