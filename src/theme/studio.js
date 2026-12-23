import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import { makeTheme, siteTypography } from './theme.js'

const display = '"Space Grotesk Variable", "Arial", sans-serif'
const body = '"Inter Variable", system-ui, sans-serif'
const heading = { fontFamily: display, fontWeight: 500, letterSpacing: '-0.04em', textWrap: 'balance' }

/** The type of our front page. Its colours are `studioStyles` in palette.js. */
const studioTheme = makeTheme(
  siteTypography(
    heading,
    {
      h1: { fontSize: 'clamp(2.5rem, 5.6vw, 5rem)', lineHeight: 1 },
      h2: { fontSize: 'clamp(1.85rem, 3.5vw, 3.1rem)', lineHeight: 1.06 },
      h3: { fontFamily: display, fontSize: '1.25rem', fontWeight: 500, letterSpacing: '-0.015em', lineHeight: 1.3 },
    },
    { fontFamily: body, overline: { fontFamily: body, fontSize: '0.875rem', fontWeight: 500, letterSpacing: 0, textTransform: 'none' }, button: { fontFamily: body, textTransform: 'none', fontWeight: 600, fontSize: '0.95rem' } },
  ),
  {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 99, minHeight: 40, paddingInline: 18 }, sizeLarge: { minHeight: 48, paddingInline: 'clamp(18px, 5vw, 24px)' } },
      variants: [{ props: { variant: 'outlined' }, style: { color: 'inherit', borderColor: 'var(--hms-lineStrong)', '&:hover': { borderColor: 'var(--hms-ink)', backgroundColor: 'transparent' } } }],
    },
  },
)

export default studioTheme
