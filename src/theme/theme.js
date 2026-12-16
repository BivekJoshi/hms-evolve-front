import { createTheme } from '@mui/material/styles'
import { fonts, tokens, tones } from './tokens.js'

const overline = { fontFamily: fonts.mono, fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.12em', lineHeight: 1.4 }

/** The public pages: poster-sized headings, text for reading. */
const siteHeading = { fontFamily: fonts.display, fontStretch: '78%', fontWeight: 700, letterSpacing: '-0.015em' }
const siteTypography = {
  fontFamily: fonts.body,
  h1: { ...siteHeading, fontSize: 'clamp(2.9rem, 7vw, 5.25rem)', lineHeight: 0.95 },
  h2: { ...siteHeading, fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', lineHeight: 1 },
  h3: { fontFamily: fonts.body, fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.3 },
  body1: { fontSize: '1.0625rem', lineHeight: 1.6 },
  body2: { lineHeight: 1.55 },
  overline,
  button: { textTransform: 'none', fontWeight: 600, fontSize: '0.975rem' },
}

/** The signed-in app: headings that name the page and step aside, text for scanning. */
const appHeading = { fontFamily: fonts.display, fontStretch: '88%', fontWeight: 650, letterSpacing: '-0.012em' }
const appTypography = {
  fontFamily: fonts.body,
  h1: { ...appHeading, fontSize: '1.75rem', lineHeight: 1.2 },
  h2: { ...appHeading, fontSize: '1.375rem', lineHeight: 1.25 },
  h3: { fontFamily: fonts.body, fontSize: '1rem', fontWeight: 600, lineHeight: 1.35 },
  h6: { fontFamily: fonts.body, fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.35 }, // dialog titles
  body1: { fontSize: '0.9375rem', lineHeight: 1.55 },
  body2: { fontSize: '0.84375rem', lineHeight: 1.5 },
  overline,
  button: { textTransform: 'none', fontWeight: 600, fontSize: '0.875rem' },
}

/** Beside something important, a plain button: white, with ink text. Green is kept for the main action. */
const plainButton = {
  color: tokens.ink,
  borderColor: tokens.lineStrong,
  backgroundColor: tokens.surface,
  '&:hover': { borderColor: tokens.slate, backgroundColor: tokens.wash },
}

const alertTones = ['success', 'warning', 'error', 'info'].map((severity) => ({
  props: { variant: 'standard', severity },
  style: {
    color: tones[severity].ink,
    backgroundColor: tones[severity].tint,
    '& .MuiAlert-icon': { color: tones[severity].solid },
  },
}))

const makeTheme = (typography) =>
  createTheme({
    palette: {
      primary: { main: tokens.ward, dark: tokens.wardDeep, contrastText: '#FFFFFF' },
      secondary: { main: tokens.amber },
      success: { main: tokens.ward, dark: tokens.wardDeep, contrastText: '#FFFFFF' },
      warning: { main: tokens.amber, contrastText: tokens.ink },
      error: { main: tokens.brick },
      info: { main: tokens.lake },
      text: { primary: tokens.ink, secondary: tokens.slate },
      background: { default: tokens.linen, paper: tokens.surface },
      divider: tokens.line,
    },
    // The unit for `borderRadius: n` in sx: 1 is 4px, 2 a control's 8px, 3 a card's 12px.
    shape: { borderRadius: 4 },
    typography,
    components: {
      MuiCssBaseline: { styleOverrides: { body: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' } } },
      MuiButtonBase: {
        styleOverrides: {
          root: { '&.Mui-focusVisible': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 } },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, minHeight: 38, paddingBlock: 6, paddingInline: 16 },
          sizeSmall: { minHeight: 32, paddingBlock: 4, paddingInline: 12, fontSize: '0.8125rem' },
          sizeLarge: { minHeight: 44, paddingBlock: 9, paddingInline: 20, fontSize: '0.9375rem' },
        },
        variants: [
          { props: { variant: 'outlined', color: 'primary' }, style: plainButton },
          { props: { variant: 'outlined', color: 'inherit' }, style: plainButton },
        ],
      },
      MuiPaper: { styleOverrides: { rounded: { borderRadius: 12 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 14 } } },
      MuiMenu: {
        styleOverrides: { paper: { borderRadius: 10, border: `1px solid ${tokens.line}`, boxShadow: '0 12px 32px -12px rgba(20, 35, 43, 0.28)' } },
      },
      MuiMenuItem: { styleOverrides: { root: { fontSize: '0.9rem', marginInline: 6, paddingInline: 10, borderRadius: 6 } } },
      MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: tokens.ink, borderRadius: 6, padding: '6px 10px', fontSize: '0.8rem', fontWeight: 500 } } },
      // The chosen one in the brand's green: at the counter, "Cash" or "Card" must be clear at a glance.
      MuiToggleButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            borderColor: tokens.lineStrong,
            color: tokens.slate,
            '&.Mui-selected, &.Mui-selected:hover': { color: tokens.ward, backgroundColor: tones.success.tint },
          },
        },
      },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiFormControl: { defaultProps: { size: 'small' } },
      MuiAutocomplete: { defaultProps: { size: 'small' } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: tokens.surface,
            fontSize: '0.9375rem',
            '&:hover:not(.Mui-disabled):not(.Mui-error):not(.Mui-focused) .MuiOutlinedInput-notchedOutline': { borderColor: tokens.slate },
          },
          notchedOutline: { borderColor: tokens.lineStrong },
        },
      },
      MuiInputLabel: { styleOverrides: { root: { fontSize: '0.9375rem' } } },
      MuiChip: {
        styleOverrides: { root: { borderRadius: 6, fontWeight: 600 }, sizeSmall: { height: 22, fontSize: '0.75rem' }, labelSmall: { paddingInline: 8 } },
      },
      MuiAlert: { styleOverrides: { root: { borderRadius: 10, alignItems: 'center', fontSize: '0.875rem' } }, variants: alertTones },
      // An arrow with nowhere to go would leave a gap before the first tab.
      MuiTabs: { styleOverrides: { root: { minHeight: 44 }, scrollButtons: { '&.Mui-disabled': { display: 'none' } } } },
      MuiTab: {
        styleOverrides: {
          root: { minWidth: 0, minHeight: 44, paddingInline: 12, fontSize: '0.875rem', '&:hover:not(.Mui-selected)': { color: tokens.ink } },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: '10px 12px',
            borderBottomColor: tokens.lineSoft,
            fontVariantNumeric: 'tabular-nums',
            '&:first-of-type': { paddingLeft: 20 },
            '&:last-of-type': { paddingRight: 20 },
          },
          head: {
            paddingBlock: 8,
            whiteSpace: 'nowrap',
            backgroundColor: tokens.wash,
            borderBottomColor: tokens.line,
            color: tokens.slate,
            fontSize: '0.78125rem',
            fontWeight: 600,
            lineHeight: 1.5,
          },
          body: {
            fontSize: '0.875rem',
            '& .MuiTypography-body1': { fontSize: '0.875rem', lineHeight: 1.45 },
            '& .MuiTypography-body2': { fontSize: '0.8125rem', lineHeight: 1.45 },
            // A column of solid green would outshout the list. Tinted here, solid under the pointer.
            '& .MuiButton-contained.MuiButton-colorPrimary:not(.Mui-disabled):not(:hover)': { color: tokens.ward, backgroundColor: tones.success.tint },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            '.MuiTableBody-root > &:last-of-type > td': { borderBottom: 0 },
            '&.MuiTableRow-hover:hover': { backgroundColor: tokens.wash },
          },
        },
      },
      MuiTablePagination: { styleOverrides: { root: { borderTop: `1px solid ${tokens.line}` }, toolbar: { minHeight: 48 }, displayedRows: { fontSize: '0.8125rem' } } },
    },
  })

export const siteTheme = makeTheme(siteTypography)

const theme = makeTheme(appTypography)

export default theme
