import { createTheme } from '@mui/material/styles';
import { fonts, tokens } from './tokens.js';

const displayBase = {
  fontFamily: fonts.display,
  fontStretch: '78%',
  fontWeight: 700,
  letterSpacing: '-0.015em',
};

const theme = createTheme({
  palette: {
    primary: { main: tokens.ward, contrastText: '#FFFFFF' },
    secondary: { main: tokens.amber },
    success: { main: tokens.ward, contrastText: '#FFFFFF' },
    warning: { main: tokens.amber, contrastText: tokens.ink },
    text: { primary: tokens.ink, secondary: tokens.slate },
    background: { default: tokens.linen, paper: tokens.surface },
    divider: tokens.line,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: fonts.body,
    h1: { ...displayBase, fontSize: 'clamp(2.9rem, 7vw, 5.25rem)', lineHeight: 0.95 },
    h2: { ...displayBase, fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', lineHeight: 1 },
    h3: { fontFamily: fonts.body, fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.3 },
    body1: { fontSize: '1.0625rem', lineHeight: 1.6 },
    body2: { lineHeight: 1.55 },
    overline: {
      fontFamily: fonts.mono,
      fontSize: '0.75rem',
      fontWeight: 500,
      letterSpacing: '0.12em',
      lineHeight: 1.4,
    },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '0.975rem' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, paddingInline: 18 },
        sizeLarge: { paddingBlock: 11, paddingInline: 24 },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 },
        },
      },
    },
  },
});

export default theme;
