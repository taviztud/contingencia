import { createTheme } from '@mui/material/styles';

const ELEVATIONS = {
    1: '0 2px 1px -1px rgba(0,0,0,.2), 0 1px 1px 0 rgba(0,0,0,.14), 0 1px 3px 0 rgba(0,0,0,.12)',
    2: '0 3px 1px -2px rgba(0,0,0,0.2), 0 2px 2px 0 rgba(0,0,0,0.14), 0 1px 5px 0 rgba(0,0,0,0.12)',
    4: '0 2px 4px -1px rgba(0,0,0,0.2), 0 4px 5px 0 rgba(0,0,0,0.14), 0 1px 10px 0 rgba(0,0,0,0.12)',
};

const theme = createTheme({
    palette: {
        primary: {
            main: '#274C77', // Azul marca
            contrastText: '#FFFFFF',
        },
        secondary: {
            main: '#F4A261', // Naranja marca
            contrastText: '#1E293B',
        },
        error: {
            main: '#f44336',
        },
        warning: {
            main: '#ff9800',
        },
        success: {
            main: '#4caf50',
        },
        info: {
            main: '#4B74A6', // Tertiary
        },
        background: {
            default: '#f4f6f9', // Light gray background
            paper: '#FFFFFF',
        },
        text: {
            primary: 'rgba(0,0,0,.87)',
            secondary: '#5B6472', // on-surface-variant
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", system-ui, sans-serif',
        fontSize: 13.44, // 0.84rem approx
        h1: { fontSize: '0.84rem', fontWeight: 600 },
        h2: { fontSize: '0.84rem', fontWeight: 600 },
        h3: { fontSize: '0.84rem', fontWeight: 600 },
        h4: { fontSize: '0.84rem', fontWeight: 600 },
        h5: { fontSize: '0.84rem', fontWeight: 600 },
        h6: { fontSize: '0.84rem', fontWeight: 600 },
        subtitle1: { fontSize: '0.84rem', fontWeight: 600, color: 'rgba(0,0,0,.87)' },
        subtitle2: { fontSize: '0.84rem', fontWeight: 500, color: '#5B6472' },
        body1: { fontSize: '0.84rem' },
        body2: { fontSize: '0.80rem' },
        button: {
            fontSize: '0.84rem',
            textTransform: 'none',
            fontWeight: 600,
        },
        caption: { fontSize: '0.75rem', color: '#5B6472' },
        // Custom variant handling would need module augmentation in TS, in JS it just works in the obj
        captionSmall: { fontSize: '0.7rem', color: '#5B6472', lineHeight: 1.2 },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '20px', // Pill shape
                    height: '34px', // Compact
                    padding: '0 14px',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: ELEVATIONS[4],
                    },
                },
                contained: {
                    boxShadow: ELEVATIONS[2],
                },
                outlined: {
                    borderColor: '#C9D3E1', // md-outline
                    color: '#274C77',
                },
                text: {
                    color: '#274C77',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: '12px',
                    boxShadow: ELEVATIONS[1],
                },
                outlined: {
                    borderColor: '#C9D3E1',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: '12px',
                    boxShadow: ELEVATIONS[1],
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#274C77',
                    boxShadow: ELEVATIONS[1],
                    borderRadius: 0,
                },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: '6px',
                    backgroundColor: '#FFFFFF',
                    '& fieldset': {
                        borderColor: '#C9D3E1', // md-outline
                    },
                    '&:hover fieldset': {
                        borderColor: '#274C77',
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: '#274C77',
                        borderWidth: '1px',
                        boxShadow: '0 0 0 2px #E3EAF3', // outline-variant
                    },
                },
                input: {
                    padding: '8px 12px',
                    fontSize: '0.84rem',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    backgroundColor: '#ECEFF6', // surface-container-high
                    color: 'rgba(0,0,0,.87)',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    borderBottom: '2px solid #E3EAF3', // divider
                    padding: '12px 16px',
                },
                body: {
                    fontSize: '0.75rem',
                    padding: '12px 16px',
                    borderBottom: '1px solid #E3EAF3',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: '14px',
                    height: '28px',
                    fontSize: '0.82rem',
                },
                filled: {
                    backgroundColor: '#D7E2F2', // primary-container
                    color: '#274C77', // primary
                },
                outlined: {
                    borderColor: '#C9D3E1',
                },
            },
        },
    },
});

export default theme;
