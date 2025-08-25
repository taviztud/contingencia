import { createTheme } from "@mui/material/styles";
import { colors, typography, spacing, radius, elevation } from "../design/tokens/tokens";

export const theme = createTheme({
  palette: {
    primary: { 
      main: colors.primary.main,
      contrastText: colors.primary.onMain,
    },
    secondary: {
      main: colors.secondary.main,
      contrastText: colors.secondary.onMain,
    },
    background: { 
      default: colors.surface.background,
      paper: colors.surface.main,
    },
    text: {
      primary: colors.surface.onMain,
      secondary: colors.surface.onVariant,
    },
    error: {
      main: colors.error.main,
      contrastText: colors.error.onMain,
    },
    warning: {
      main: colors.warning.main,
      contrastText: colors.warning.onMain,
    },
    success: {
      main: colors.success.main,
      contrastText: colors.success.onMain,
    },
    info: {
      main: colors.info.main,
      contrastText: colors.info.onMain,
    },
    divider: colors.divider,
  },
  typography: {
    fontFamily: typography.fontFamily,
    fontSize: 14, // MUI base font size
    allVariants: { 
      fontSize: typography.fontSize.heading,
    },
    h1: { fontSize: typography.fontSize.heading, fontWeight: typography.fontWeight.bold },
    h2: { fontSize: typography.fontSize.heading, fontWeight: typography.fontWeight.bold },
    h3: { fontSize: typography.fontSize.heading, fontWeight: typography.fontWeight.bold },
    h4: { fontSize: typography.fontSize.heading, fontWeight: typography.fontWeight.bold },
    h5: { fontSize: typography.fontSize.heading, fontWeight: typography.fontWeight.medium },
    h6: { fontSize: typography.fontSize.heading, fontWeight: typography.fontWeight.medium },
    subtitle1: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.medium,
    },
    body1: {
      fontSize: typography.fontSize.body1,
      fontWeight: typography.fontWeight.regular,
    },
    body2: {
      fontSize: typography.fontSize.body2,
      fontWeight: typography.fontWeight.regular,
    },
    caption: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.regular,
    },
  },
  spacing: (factor) => {
    const spacingValues = {
      0: '0px',
      1: spacing.xs,
      2: spacing.sm,
      3: spacing.md,
      4: spacing.lg,
      5: spacing.xl,
    };
    return spacingValues[factor] || `${factor * 8}px`;
  },
  shape: {
    borderRadius: parseInt(radius.md),
  },
  components: {
    // TextField helper text font size
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontSize: typography.fontSize.body2,
        },
      },
    },
    
    // Button styling using design tokens
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.xxl,
          fontFamily: typography.fontFamily,
          fontSize: typography.fontSize.base,
          fontWeight: typography.fontWeight.medium,
          textTransform: 'none',
        },
        contained: {
          backgroundColor: colors.primary.main,
          color: colors.primary.onMain,
          boxShadow: elevation[2],
          '&:hover': {
            backgroundColor: colors.primary.main,
            boxShadow: elevation[4],
            filter: 'brightness(0.95)',
          },
        },
        outlined: {
          borderColor: colors.outline.main,
          color: colors.primary.main,
          '&:hover': {
            backgroundColor: `color-mix(in srgb, ${colors.primary.main} 8%, transparent)`,
            borderColor: colors.outline.main,
          },
        },
        text: {
          color: colors.primary.main,
          '&:hover': {
            backgroundColor: `color-mix(in srgb, ${colors.primary.main} 8%, transparent)`,
          },
        },
      },
    },
    
    // Paper styling using design tokens
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface.main,
          borderRadius: radius.lg,
        },
        elevation1: {
          boxShadow: elevation[1],
        },
        elevation2: {
          boxShadow: elevation[2],
        },
        elevation3: {
          boxShadow: elevation[3],
        },
        elevation4: {
          boxShadow: elevation[4],
        },
      },
    },
    
    // Card styling using design tokens
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface.main,
          borderRadius: radius.lg,
          boxShadow: elevation[1],
          '&:hover': {
            boxShadow: elevation[3],
          },
        },
      },
    },
    
    // Typography styling using design tokens
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: typography.fontFamily,
        },
        h4: {
          fontSize: typography.fontSize.heading,
          fontWeight: typography.fontWeight.bold,
          color: colors.surface.onMain,
        },
        h6: {
          fontSize: typography.fontSize.heading,
          fontWeight: typography.fontWeight.medium,
          color: colors.surface.onMain,
        },
        body1: {
          fontSize: typography.fontSize.body1,
          color: colors.surface.onMain,
        },
        body2: {
          fontSize: typography.fontSize.body1,
          color: colors.surface.onMain,
        },
      },
    },
    
    // Table styling using design tokens  
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            backgroundColor: colors.surface.containerHigh,
            color: colors.surface.onMain,
            fontSize: typography.fontSize.body2,
            fontWeight: typography.fontWeight.medium,
            borderBottom: `2px solid ${colors.divider}`,
          },
        },
      },
    },
    
    MuiTableBody: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            fontSize: typography.fontSize.body2,
            color: colors.surface.onMain,
            borderBottom: `1px solid ${colors.outline.variant}`,
          },
          '& .MuiTableRow-root:hover': {
            backgroundColor: colors.surface.containerLow,
          },
          '& .MuiTableRow-root:nth-of-type(even)': {
            backgroundColor: colors.surface.containerLowest,
          },
        },
      },
    },
    
    // Tabs styling using design tokens
    MuiTabs: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${colors.divider}`,
          '& .MuiTabs-indicator': {
            backgroundColor: colors.primary.main,
            height: '2px',
          },
        },
      },
    },
    
    MuiTab: {
      styleOverrides: {
        root: {
          fontSize: typography.fontSize.body2,
          fontWeight: typography.fontWeight.bold,
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          color: colors.surface.onVariant,
          fontFamily: typography.fontFamily,
          '&.Mui-selected': {
            color: colors.primary.main,
          },
        },
      },
    },
    
    // Alert styling using design tokens
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: radius.lg,
          fontFamily: typography.fontFamily,
          fontSize: typography.fontSize.body1,
        },
        standardError: {
          backgroundColor: `color-mix(in srgb, ${colors.error.main} 12%, ${colors.surface.main})`,
          color: colors.surface.onMain,
          border: `1px solid ${colors.error.main}`,
        },
        standardWarning: {
          backgroundColor: `color-mix(in srgb, ${colors.warning.main} 12%, ${colors.surface.main})`,
          color: colors.surface.onMain,
          border: `1px solid ${colors.warning.main}`,
        },
        standardSuccess: {
          backgroundColor: `color-mix(in srgb, ${colors.success.main} 12%, ${colors.surface.main})`,
          color: colors.surface.onMain,
          border: `1px solid ${colors.success.main}`,
        },
        standardInfo: {
          backgroundColor: `color-mix(in srgb, ${colors.info.main} 12%, ${colors.surface.main})`,
          color: colors.surface.onMain,
          border: `1px solid ${colors.info.main}`,
        },
      },
    },
    
    // Chip styling using design tokens
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '14px',
          height: '28px',
          fontSize: typography.fontSize.caption,
          fontFamily: typography.fontFamily,
        },
        filled: {
          backgroundColor: colors.primary.container,
          color: colors.primary.main,
        },
      },
    },
    
    // TextField styling using design tokens
    MuiTextField: {
      styleOverrides: {
        root: {
          fontFamily: typography.fontFamily,
          '& .MuiInputBase-root': {
            fontSize: typography.fontSize.body1,
            color: colors.surface.onMain,
            fontFamily: typography.fontFamily,
          },
          '& .MuiOutlinedInput-root': {
            borderRadius: radius.sm,
            '& fieldset': {
              borderColor: colors.outline.main,
            },
            '&:hover fieldset': {
              borderColor: colors.outline.main,
            },
            '&.Mui-focused fieldset': {
              borderColor: colors.primary.main,
              borderWidth: '2px',
            },
          },
        },
      },
    },
    
    // IconButton styling using design tokens
    MuiIconButton: {
      styleOverrides: {
        root: {
          padding: spacing.sm,
          borderRadius: radius.sm,
          '&:hover': {
            backgroundColor: colors.surface.containerHigh,
          },
        },
      },
    },
    
    // Container styling using design tokens
    MuiContainer: {
      styleOverrides: {
        root: {
          maxWidth: '1280px !important',
          padding: `0 ${spacing.xl} !important`,
          backgroundColor: colors.surface.background,
          fontFamily: typography.fontFamily,
        },
      },
    },
    
    // CardContent styling using design tokens
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: spacing.xl,
        },
      },
    },
  },
});