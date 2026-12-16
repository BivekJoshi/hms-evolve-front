import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { CONTROL_RULES, VERDICTS } from '../../constants/labSafety.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatMoment } from '../../utils/hospitalTime.js'

const HEIGHT = 208
const EDGE = 4 // SD shown above and below; further off sits on the edge
const SIDE = 4 // percent left free on both sides
const LINES = [3, 2, 1, 0, -1, -2, -3]
const COLORS = { OK: tokens.chart, WARNING: tokens.amber, OUT: tokens.brick }

const heightOf = (sd) => ((EDGE - Math.max(-EDGE, Math.min(EDGE, sd))) / (2 * EDGE)) * HEIGHT
const lowerFirst = (text) => text[0].toLowerCase() + text.slice(1)
const round = (value) => Number(value.toFixed(4))

/** A dot when it is fine, a diamond when it isn't: the colour is not the only sign. */
function Mark({ x, y, verdict }) {
  const ring = { stroke: tokens.surface, strokeWidth: 2, fill: COLORS[verdict] }
  if (verdict === 'OK') return <circle cx={x} cy={y} r={5} {...ring} />
  return (
    <svg x={x} y={y} overflow="visible">
      <rect x={-5} y={-5} width={10} height={10} transform="rotate(45)" {...ring} />
    </svg>
  )
}

/**
 * The runs of one part of a control, oldest on the left, as distances from what it
 * should measure (a Levey-Jennings chart). The page's table holds the same numbers.
 */
function ControlChart({ target }) {
  const { mean, sd, unit, partName } = target
  const runs = target.runs.toReversed()
  if (!runs.length) return <Typography color="textSecondary">Not run yet. It should measure {mean} {unit}, give or take {sd}.</Typography>

  const left = (index) => (runs.length === 1 ? 50 : SIDE + (index / (runs.length - 1)) * (100 - 2 * SIDE))
  const points = runs.map((run, index) => ({ run, x: left(index), y: heightOf((run.value - mean) / sd) }))

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '92px minmax(0, 1fr)' }}>
      <Box aria-hidden sx={{ position: 'relative', height: HEIGHT, fontSize: '0.75rem', color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
        {LINES.filter((line) => Math.abs(line) !== 1).map((line) => (
          <Box key={line} sx={{ position: 'absolute', top: heightOf(line) - 9, right: 10, whiteSpace: 'nowrap' }}>
            {line === 0 ? 'Should be' : `${line > 0 ? '+' : '−'}${Math.abs(line)} SD`} <strong>{round(mean + line * sd)}</strong>
          </Box>
        ))}
      </Box>
      <Box component="svg" role="group" aria-label={`Latest runs of ${partName}`} sx={{ width: '100%', height: HEIGHT, overflow: 'visible' }}>
        {LINES.map((line) => (
          <line
            key={line}
            x1="0" x2="100%" y1={heightOf(line)} y2={heightOf(line)}
            {...(Math.abs(line) >= 2 ? { stroke: tokens.slate, strokeWidth: 1.5, strokeDasharray: '6 4', opacity: Math.abs(line) === 3 ? 0.9 : 0.45 } : { stroke: line ? tokens.lineSoft : tokens.lineStrong, strokeWidth: 1 })}
          />
        ))}
        {points.slice(1).map((point, index) => (
          <line key={point.run.id} x1={`${points[index].x}%`} y1={points[index].y} x2={`${point.x}%`} y2={point.y} stroke={tokens.chart} strokeWidth={2} strokeLinecap="round" />
        ))}
        {points.map(({ run, x, y }) => (
          <Tooltip
            key={run.id}
            title={
              <>
                <strong>{run.value} {unit}</strong>
                <br />
                {VERDICTS[run.verdict].label}{run.rule && `: ${lowerFirst(CONTROL_RULES[run.rule])} (${run.rule})`}
                <br />
                {formatMoment(run.createdAt)}, {run.runBy}
              </>
            }
          >
            <Box component="g" tabIndex={0} role="img" aria-label={`${formatMoment(run.createdAt)}: ${run.value} ${unit}, ${VERDICTS[run.verdict].label}`} sx={{ outline: 'none', '&:focus-visible .hit': { stroke: tokens.amber, strokeWidth: 3 } }}>
              <circle className="hit" cx={`${x}%`} cy={y} r={13} fill="transparent" />
              <Mark x={`${x}%`} y={y} verdict={run.verdict} />
              {run.verdict === 'OUT' && (
                <text x={`${x}%`} y={y} dx={x > 88 ? -12 : 12} dy="0.35em" textAnchor={x > 88 ? 'end' : 'start'} fontSize="12" fontWeight="600" fill={tokens.ink} stroke={tokens.surface} strokeWidth="4" paintOrder="stroke">{run.rule}</text>
              )}
            </Box>
          </Tooltip>
        ))}
      </Box>
      <Box sx={{ gridColumn: 2, display: 'flex', justifyContent: runs.length === 1 ? 'center' : 'space-between', mt: 0.75, fontSize: '0.75rem', color: 'text.secondary' }}>
        <span>{formatDay(runs[0].createdAt)}</span>
        {runs.length > 1 && <span>{formatDay(runs.at(-1).createdAt)}</span>}
      </Box>
    </Box>
  )
}

export default ControlChart
