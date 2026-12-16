import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { nameHour } from '../../../../helper/site.js'
import { tokens } from '../../../../theme/tokens.js'
import { formatClock } from '../../../../utils/hospitalTime.js'

const DAY = 24 * 60
const CENTRE = 200
const OUTER = 168 // the first doctor's ring
const STEP = 15

/** Noon stands at the top and midnight at the foot: the day passes over the dial as the sun does. */
const angleOf = (minute) => (minute / DAY) * 2 * Math.PI + Math.PI / 2
const pointAt = (minute, radius) => [CENTRE + radius * Math.cos(angleOf(minute)), CENTRE + radius * Math.sin(angleOf(minute))]
const round = (points) => points.map((n) => n.toFixed(2)).join(' ')

function arcOf({ from, until }, radius) {
  const isLong = until - from > DAY / 2 ? 1 : 0
  return `M ${round(pointAt(from, radius))} A ${radius} ${radius} 0 ${isLong} 1 ${round(pointAt(Math.min(until, DAY - 1), radius))}`
}

const COLORS = { NOW: tokens.accent, LATER: tokens.ward, DONE: tokens.lineStrong }
const asClock = (minute) => formatClock([Math.floor(minute / 60), minute % 60].map((n) => String(n).padStart(2, '0')).join(':'))

/**
 * The hospital's day and night as one round: each doctor of today has a ring, drawn
 * while they see patients, and the hand stands at now. `lit` is the row pointed at in
 * the list beside it, which says the same in words.
 */
function DayDial({ rows, minute, words, lit }) {
  return (
    <Box sx={{ position: 'relative', width: '100%', maxWidth: 460, aspectRatio: '1', mx: 'auto' }}>
      <Box component="svg" aria-hidden viewBox="0 0 400 400" sx={{ display: 'block', width: '100%', overflow: 'visible' }}>
        <circle cx={CENTRE} cy={CENTRE} r="196" fill={tokens.surface} />
        {Array.from({ length: 24 }, (_, hour) => {
          const isNamed = hour % 6 === 0
          const [x, y] = pointAt(hour * 60, 190)
          const [x2, y2] = pointAt(hour * 60, isNamed ? 180 : 185)
          return <line key={hour} x1={x} y1={y} x2={x2} y2={y2} stroke={isNamed ? tokens.ink : tokens.fog} strokeWidth={isNamed ? 2.5 : 1.5} strokeLinecap="round" />
        })}
        {rows.map(({ key, state, turns }, index) => (
          <Box key={key} component="g" sx={{ opacity: lit === null || lit === key ? 1 : 0.25, transition: 'opacity 150ms ease' }}>
            <circle cx={CENTRE} cy={CENTRE} r={OUTER - index * STEP} fill="none" stroke={tokens.lineSoft} strokeWidth="1" />
            {turns.map((turn) => (
              <Box
                key={turn.from}
                component="path"
                d={arcOf(turn, OUTER - index * STEP)}
                pathLength="1"
                sx={{
                  fill: 'none',
                  stroke: COLORS[state],
                  strokeWidth: state === 'NOW' ? 9 : 6,
                  strokeLinecap: 'round',
                  strokeDasharray: 1,
                  '@keyframes hms-draw': { from: { strokeDashoffset: 1 }, to: { strokeDashoffset: 0 } },
                  '@media (prefers-reduced-motion: no-preference)': { animation: `hms-draw 900ms ${index * 70}ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards` },
                }}
              />
            ))}
          </Box>
        ))}
        <line {...Object.fromEntries(['x1', 'y1'].map((name, i) => [name, pointAt(minute, 84)[i]]))} {...Object.fromEntries(['x2', 'y2'].map((name, i) => [name, pointAt(minute, 192)[i]]))} stroke={tokens.ink} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx={pointAt(minute, 192)[0]} cy={pointAt(minute, 192)[1]} r="6" fill={tokens.ink} />
      </Box>
      {[[12, 'top'], [18, 'right'], [0, 'bottom'], [6, 'left']].map(([hour, side]) => {
        const isUpright = side === 'top' || side === 'bottom'
        return (
          <Typography key={hour} aria-hidden variant="body2" color="textSecondary" sx={{ position: 'absolute', [side]: isUpright ? -26 : { xs: 'auto', sm: -14 }, display: isUpright ? 'block' : { xs: 'none', sm: 'block' }, ...(isUpright ? { left: '50%', transform: 'translateX(-50%)' } : { top: '50%', transform: `translate(${side === 'left' ? '-100%' : '100%'}, -50%)` }), whiteSpace: 'nowrap' }}>
            {nameHour(hour * 60)}
          </Typography>
        )
      })}
      <Box sx={{ position: 'absolute', inset: '31%', display: 'grid', placeContent: 'center', textAlign: 'center' }}>
        <Typography variant="h2" component="p" sx={{ fontSize: 'clamp(1.1rem, 2.3vw, 1.6rem)', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{asClock(minute)}</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5, lineHeight: 1.3 }}>{words}</Typography>
      </Box>
    </Box>
  )
}

export default DayDial
