import '@fontsource-variable/anek-devanagari/wdth.css'
import NightDoctor from './NightDoctor.jsx'
import NightHero from './NightHero.jsx'
import { onPanel } from '../../../../theme/grounds.js'
import { makeTheme, siteTypography } from '../../../../theme/theme.js'
import { tokens } from '../../../../theme/tokens.js'

const face = '"Anek Devanagari Variable", "Noto Sans Devanagari", system-ui, sans-serif'
const heading = { fontFamily: face, fontStretch: '125%', fontWeight: 500, letterSpacing: '-0.025em' }
const well = { p: { xs: 2.5, md: 5 }, borderRadius: { xs: 5, md: 8 } }

/** "Night shift": always dark, wide letters, and the hospital's day and night on one dial. */
export default {
  isAlwaysDark: true,
  theme: makeTheme(
    siteTypography(
      heading,
      {
        h1: { fontSize: 'clamp(2.4rem, 5vw, 4.1rem)', lineHeight: 1.04 },
        h2: { fontSize: 'clamp(1.7rem, 3vw, 2.5rem)', lineHeight: 1.1 },
        h3: { fontFamily: face, fontStretch: '112%', fontSize: '1.25rem', fontWeight: 600 },
      },
      { fontFamily: face, body1: { fontSize: '1.125rem', lineHeight: 1.55 }, body2: { fontSize: '1rem', lineHeight: 1.5 }, button: { textTransform: 'none', fontWeight: 600, fontSize: '1.05rem' } },
    ),
    { MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 99, minHeight: 40, paddingInline: 18 }, sizeLarge: { minHeight: 50, paddingInline: 26 } } } },
  ),
  header: { bar: { bgcolor: `color-mix(in srgb, ${tokens.linen} 88%, transparent)`, backdropFilter: 'blur(10px)', borderBottom: 0 }, name: { fontFamily: face, fontStretch: '115%', fontWeight: 600, fontSize: { xs: '1.15rem', sm: '1.3rem' } } },
  section: { outer: { TINT: { py: { xs: 3, md: 4 } }, COLOR: { py: { xs: 3, md: 4 } } }, inner: { TINT: { ...well, bgcolor: tokens.surface }, COLOR: { ...well, ...onPanel } } },
  top: { pb: { xs: 1, md: 2 } },
  card: { borderRadius: 5, bgcolor: tokens.surface },
  quote: { fontSize: '1.25rem' },
  doctors: { gap: 2 },
  Hero: NightHero,
  Doctor: NightDoctor,
}
