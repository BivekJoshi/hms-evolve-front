import BoardDoctor from './BoardDoctor.jsx'
import BoardHero from './BoardHero.jsx'
import { onPanel } from '../../../../theme/grounds.js'
import { siteTheme } from '../../../../theme/theme.js'
import { tokens } from '../../../../theme/tokens.js'

/** "Front desk": the board by the desk, with who is in today drawn along the day. */
export default {
  theme: siteTheme,
  section: { outer: { TINT: { bgcolor: tokens.surface, borderBlock: `1px solid ${tokens.line}` }, COLOR: onPanel } },
  top: onPanel,
  card: { border: `1px solid ${tokens.line}`, borderRadius: 3, bgcolor: tokens.surface },
  Hero: BoardHero,
  Doctor: BoardDoctor,
}
