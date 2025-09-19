import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#ffb400', // The vibrant orange/gold accent
    },
    background: {
      default: '#101010', // A deep, almost black background
      paper: '#1a1a1a',   // Sidebar and card background
    },
    text: {
      primary: '#ffffff',
      secondary: '#aaaaaa',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
  },
  components: {
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            color: '#ffb400',
            backgroundColor: 'rgba(255, 180, 0, 0.08)',
            '& .MuiListItemIcon-root': {
              color: '#ffb400',
            },
          },
        },
      },
    },
    MuiButton: {
        styleOverrides: {
            root: {
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
            }
        }
    }
  },
});

export default theme;