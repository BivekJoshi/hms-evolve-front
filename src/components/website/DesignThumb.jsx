import Box from '@mui/material/Box'
import Look from '../../theme/Look.jsx'
import { tokens } from '../../theme/tokens.js'

// Each design in a few shapes, in the hospital's own colours: its top, and how it shows today's doctors.

const bar = (width, color, sx) => <Box sx={{ width, height: 5, borderRadius: '2px', bgcolor: color, ...sx }} />
const words = (color, quiet) => (
  <Box sx={{ display: 'grid', gap: '5px' }}>
    {bar('86%', color, { height: 11 })}
    {bar('58%', color, { height: 11 })}
    {bar('70%', quiet, { mt: '3px' })}
  </Box>
)
const WHITE = '#FFFFFF'
const HAZE = 'rgba(255, 255, 255, 0.55)'

const Board = () => (
  <>
    <Box sx={{ height: '58%', p: '14px 16px', bgcolor: tokens.panel }}>{words(WHITE, HAZE)}</Box>
    <Box sx={{ position: 'absolute', inset: '48% 12px 12px', p: '10px', display: 'grid', gap: '6px', alignContent: 'center', borderRadius: '6px', bgcolor: tokens.surface, border: `1px solid ${tokens.line}` }}>
      {[['10%', '46%', tokens.ward], ['30%', '40%', tokens.wardTint], ['52%', '38%', tokens.wardTint]].map(([left, width, color]) => <Box key={left} sx={{ ml: left, width, height: 8, borderRadius: '3px', border: `1px solid ${tokens.ward}`, bgcolor: color }} />)}
    </Box>
  </>
)

const Journal = () => (
  <Box sx={{ height: '100%', p: '16px', bgcolor: tokens.surface }}>
    <Box sx={{ mb: '14px', fontFamily: 'Georgia, serif', fontSize: 30, fontWeight: 700, lineHeight: 1, color: 'primary.main' }}>Aa</Box>
    <Box sx={{ pt: '10px', display: 'grid', gap: '10px', borderTop: `2px solid ${tokens.ward}` }}>
      {['38%', '48%', '32%'].map((width) => (
        <Box key={width} sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {bar(width, tokens.ink)}
          <Box sx={{ flex: 1, borderBottom: `2px dotted ${tokens.lineStrong}` }} />
          {bar('16%', tokens.slate)}
        </Box>
      ))}
    </Box>
  </Box>
)

const Night = () => (
  <Box sx={{ height: '100%', p: '16px', display: 'grid', gridTemplateColumns: '1fr 42%', gap: '14px', alignItems: 'center' }}>
    {words(tokens.ink, tokens.slate)}
    <Box component="svg" viewBox="0 0 100 100" sx={{ width: '100%' }}>
      <circle cx="50" cy="50" r="49" fill={tokens.surface} />
      {[[42, tokens.accent, '0 4 34 62'], [34, tokens.ward, '0 30 28 42'], [26, tokens.ward, '0 52 22 26']].map(([r, color, dash]) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" pathLength="100" strokeDasharray={dash} transform="rotate(150 50 50)" />)}
      <line x1="50" y1="32" x2="50" y2="3" stroke={tokens.ink} strokeWidth="2" strokeLinecap="round" />
    </Box>
  </Box>
)

const Garden = () => (
  <Box sx={{ height: '100%', p: '10px', display: 'grid', gridTemplateColumns: '1.55fr 1fr', gridTemplateRows: '1.5fr 1fr', gap: '6px' }}>
    <Box sx={{ p: '14px', borderRadius: '18px 18px 4px 18px', bgcolor: tokens.panel }}>{words(WHITE, HAZE)}</Box>
    <Box sx={{ borderRadius: '18px 18px 18px 4px', bgcolor: tokens.accent }} />
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: '18px 4px 18px 18px', bgcolor: tokens.accentTint }}>
      {[tokens.accent, tokens.surface, tokens.surface].map((color, index) => <Box key={index} sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: color }} />)}
    </Box>
    <Box sx={{ borderRadius: '4px 18px 18px 18px', bgcolor: tokens.wardTint }} />
  </Box>
)

const DRAWN = { BOARD: Board, JOURNAL: Journal, NIGHT: Night, GARDEN: Garden }

/** A small drawing of a design, in these colours. */
function DesignThumb({ design, colors, isDark }) {
  const Drawing = DRAWN[design]
  return (
    <Look colors={colors} isDark={design === 'NIGHT' || isDark} sx={{ position: 'relative', height: 150, overflow: 'hidden' }}>
      <Drawing />
    </Look>
  )
}

export default DesignThumb
