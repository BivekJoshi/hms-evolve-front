import '@fontsource-variable/eczar'
import JournalDoctor from './JournalDoctor.jsx'
import JournalHero from './JournalHero.jsx'
import { onPanel } from '../../../../theme/grounds.js'
import { makeTheme, siteTypography } from '../../../../theme/theme.js'
import { tokens } from '../../../../theme/tokens.js'

const serif = '"Eczar Variable", "Noto Serif Devanagari", Georgia, serif'
const heading = { fontFamily: serif, fontWeight: 600, letterSpacing: '-0.015em' }

/** "Register": set like a book, the doctors as they stand on the board at the door. Its typeface has Nepali letters of the same cut. */
export default {
  theme: makeTheme(
    siteTypography(heading, {
      h1: { fontSize: 'clamp(2.7rem, 6.6vw, 5.25rem)', lineHeight: 1 },
      h2: { fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)', lineHeight: 1.08 },
      h3: { ...heading, fontSize: '1.35rem', letterSpacing: '-0.005em' },
    }),
  ),
  page: { bgcolor: tokens.surface },
  header: { bar: { borderBottom: 0 }, name: { fontFamily: serif, fontStretch: '100%', fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }, link: { fontSize: '1rem' } },
  section: { isBeside: false, outer: { TINT: { bgcolor: tokens.wardTint }, COLOR: onPanel }, title: { color: 'primary.main' } },
  top: { pb: { xs: 1, md: 2 }, '& h1': { color: 'primary.main' } },
  card: { pt: 2, borderTop: `3px solid ${tokens.ward}`, '& > div': { px: 0 } },
  quote: { fontFamily: serif, fontSize: '1.35rem', lineHeight: 1.45 },
  doctors: { display: 'block', borderTop: `1px solid ${tokens.line}` },
  Hero: JournalHero,
  Doctor: JournalDoctor,
}
