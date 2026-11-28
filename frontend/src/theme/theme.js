import { createTheme } from '@mui/material/styles';

/**
 * Centralized MUI v7 theme synchronized with Warm Architectural Hospitality tokens.
 */
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#13262F',
      dark: '#0C181E',
      light: '#2B4A59',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#B5834B',
      dark: '#9A6C39',
      light: '#C89B67',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FAF8F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#182228',
      secondary: '#53616A',
      disabled: '#7B8890',
    },
    divider: '#E4DFD7',
    success: {
      main: '#1E7E5A',
      light: '#EAF7F1',
    },
    info: {
      main: '#235789',
      light: '#EAF2FA',
    },
    warning: {
      main: '#B45309',
      light: '#FEF3C7',
    },
    error: {
      main: '#C0392B',
      light: '#FDECEC',
    },
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: {
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      fontWeight: 600,
      letterSpacing: '-0.02em',
      lineHeight: 1.08,
    },
    h2: {
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      fontWeight: 600,
      letterSpacing: '-0.015em',
      lineHeight: 1.15,
    },
    h3: {
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      fontWeight: 600,
      letterSpacing: '-0.01em',
      lineHeight: 1.2,
    },
    h4: {
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      fontWeight: 600,
      lineHeight: 1.25,
    },
    h5: {
      fontWeight: 600,
      lineHeight: 1.35,
    },
    h6: {
      fontWeight: 600,
      lineHeight: 1.4,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.01em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#FAF8F5',
          color: '#182228',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 20px',
          transition: 'all 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        },
        containedPrimary: {
          backgroundColor: '#13262F',
          '&:hover': {
            backgroundColor: '#1D3642',
            transform: 'translateY(-1px)',
            boxShadow: '0 8px 20px rgba(19, 38, 47, 0.16)',
          },
        },
        containedSecondary: {
          backgroundColor: '#B5834B',
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#9A6C39',
            transform: 'translateY(-1px)',
            boxShadow: '0 8px 20px rgba(181, 131, 75, 0.28)',
          },
        },
        outlined: {
          borderColor: '#D5CEC3',
          '&:hover': {
            borderColor: '#13262F',
            backgroundColor: 'rgba(19, 38, 47, 0.04)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid #E4DFD7',
          boxShadow: '0 4px 16px rgba(19, 38, 47, 0.05)',
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#D5CEC3',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#9A6C39',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#13262F',
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 9999,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: '1px solid #E4DFD7',
          boxShadow: '0 24px 56px rgba(19, 38, 47, 0.18)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: '#53616A',
          backgroundColor: '#F2EFE9',
          borderBottom: '1px solid #E4DFD7',
        },
        body: {
          borderBottom: '1px solid #EEEAE2',
        },
      },
    },
  },
});

export default theme;
