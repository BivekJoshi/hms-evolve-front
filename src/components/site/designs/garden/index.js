import '@fontsource-variable/baloo-2'
import GardenDoctor from './GardenDoctor.jsx'
import GardenHero from './GardenHero.jsx'
import { onPanel } from '../../../../theme/grounds.js'
import { makeTheme, siteTypography } from '../../../../theme/theme.js'
import { tokens } from '../../../../theme/tokens.js'

const round = '"Baloo 2 Variable", "Noto Sans Devanagari", system-ui, sans-serif'
const heading = { fontFamily: round, fontWeight: 700, letterSpacing: '-0.01em' }
const bed = { width: 'calc(100% - 24px)', mx: 'auto', mb: '12px', borderRadius: { xs: '32px', md: '56px' } }

/** "Courtyard": bright and round, for hospitals with children and families. Its typeface has Nepali letters in the same hand. */
export default {
  theme: makeTheme(
    siteTypography(heading, {
      h1: { fontSize: 'clamp(2.6rem, 5.4vw, 4.4rem)', lineHeight: 0.98 },
      h2: { fontSize: 'clamp(2rem, 3.8vw, 3rem)', lineHeight: 1.05 },
      h3: { ...heading, fontSize: '1.35rem', lineHeight: 1.2 },
    }),
    { MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 99, minHeight: 40, paddingInline: 18 }, sizeLarge: { minHeight: 48, paddingInline: 24 } } } },
  ),
  header: { bar: { bgcolor: `color-mix(in srgb, ${tokens.linen} 90%, transparent)`, backdropFilter: 'blur(10px)', borderBottom: 0 }, name: { fontFamily: round, fontStretch: '100%', fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } } },
  section: { isCentred: true, outer: { TINT: { ...bed, bgcolor: tokens.wardTint }, COLOR: { ...bed, ...onPanel } } },
  top: { textAlign: 'center', '& h1, & p': { mx: 'auto' } },
  card: { borderRadius: '32px', bgcolor: tokens.surface },
  quote: { fontSize: '1.2rem' },
  doctors: { gap: 2 },
  Hero: GardenHero,
  Doctor: GardenDoctor,
}
