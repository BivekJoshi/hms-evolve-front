import { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'
import { formatPastDay, formatPastMoment } from '../../utils/hospitalTime.js'

const HEIGHT = 216
const SIDE = 3 // percent left free on both sides
const DOTS = 40 // with more points the line alone is clearer
const LABEL = 18 // how far apart two names at the end of their lines must be

/** Round steps from below the lowest value to above the highest. */
function scaleOf(values) {
  const high = Math.max(...values)
  const low = Math.min(...values)
  const rough = (high - low || Math.abs(high) / 10 || 1) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((times) => times * power).find((size) => size >= rough)
  const first = Math.floor(low / step)
  const last = Math.max(Math.ceil(high / step), first + 1)
  return { min: first * step, max: last * step, ticks: Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(8))) }
}

/** Where the names stand at the right, pushed apart when the lines end close together. */
function placeNames(ends) {
  const sorted = ends.toSorted((a, b) => a.y - b.y)
  sorted.forEach((end, i) => {
    if (i && end.y - sorted[i - 1].y < LABEL) end.y = sorted[i - 1].y + LABEL
  })
  return sorted
}

/**
 * Measurements over time, one unit to a chart. `points` are `{ id, at, values, note, isOff }`,
 * the oldest first, with one value for each of `names` (none may be missing from all of
 * them); `isOff` marks one that isn't normal, and `normal` (`{ low, high }`) shades what is.
 * Pointing at it, or the arrow keys, read one out. Whoever shows it has the same numbers in a list.
 */
function TrendChart({ label, unit, names, points, normal }) {
  const [active, setActive] = useState(null) // the index of the point being read

  const start = Date.parse(points[0].at)
  const length = Date.parse(points.at(-1).at) - start
  const placed = points.map((point) => ({ ...point, x: length ? SIDE + ((Date.parse(point.at) - start) / length) * (100 - 2 * SIDE) : 50 }))
  const limits = [normal?.low, normal?.high].filter(Number.isFinite)
  const { min, max, ticks } = scaleOf([...points.flatMap((point) => point.values).filter(Number.isFinite), ...limits])
  const heightOf = (value) => ((max - value) / (max - min)) * HEIGHT
  const lines = names.map((name, i) => ({ name, dots: placed.filter((point) => Number.isFinite(point.values[i])).map((point) => ({ id: point.id, x: point.x, y: heightOf(point.values[i]), value: point.values[i], isOff: point.isOff })) }))
  const ends = placeNames(lines.filter((line) => line.dots.length).map(({ name, dots }) => ({ name, y: dots.at(-1).y, value: dots.at(-1).value })))
  const reading = active === null ? null : placed[Math.min(active, placed.length - 1)]

  const follow = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 100
    setActive(placed.reduce((best, point, i) => (Math.abs(point.x - x) < Math.abs(placed[best].x - x) ? i : best), 0))
  }
  const step = (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!by) return
    event.preventDefault()
    setActive((current) => Math.max(0, Math.min(placed.length - 1, (current ?? placed.length) + by)))
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', columnGap: 1.25, pt: 1 }}>
      <Box aria-hidden sx={{ position: 'relative', width: 40, height: HEIGHT, fontSize: '0.75rem', lineHeight: 1, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
        {ticks.map((tick) => (
          <Box key={tick} component="span" sx={{ position: 'absolute', right: 0, top: heightOf(tick), transform: 'translateY(-50%)' }}>{tick}</Box>
        ))}
      </Box>

      <Box
        role="img"
        tabIndex={0}
        aria-label={`${label}, ${points.length} measurements. ${reading ? `${formatPastMoment(reading.at)}: ${reading.values.filter(Number.isFinite).join(' / ')} ${unit}` : 'Arrow keys read them out.'}`}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setActive(null)}
        onKeyDown={step}
        onBlur={() => setActive(null)}
        sx={{ position: 'relative', height: HEIGHT, borderRadius: '4px', '&:focus-visible': { outline: `3px solid ${tokens.amber}`, outlineOffset: 2 } }}
      >
        <Box component="svg" aria-hidden sx={{ display: 'block', width: '100%', height: HEIGHT, overflow: 'visible' }}>
          {limits.length > 0 && (
            <rect x="0" width="100%" y={heightOf(normal.high ?? max)} height={heightOf(normal.low ?? min) - heightOf(normal.high ?? max)} fill={tokens.goodTint} />
          )}
          {ticks.map((tick, i) => (
            <line key={tick} x1="0" x2="100%" y1={heightOf(tick)} y2={heightOf(tick)} stroke={i ? tokens.lineSoft : tokens.lineStrong} strokeWidth="1" />
          ))}
          {reading && <line x1={`${reading.x}%`} x2={`${reading.x}%`} y1="0" y2={HEIGHT} stroke={tokens.slate} strokeWidth="1" />}
          {lines.map(({ name, dots }) => (
            <g key={name}>
              {dots.slice(1).map((dot, i) => (
                <line key={dot.id} x1={`${dots[i].x}%`} y1={dots[i].y} x2={`${dot.x}%`} y2={dot.y} stroke={tokens.chart} strokeWidth="2" strokeLinecap="round" />
              ))}
              {dots
                .filter((dot, i) => dots.length <= DOTS || dot.isOff || i === dots.length - 1 || dot.id === reading?.id)
                .map((dot) => (
                  <svg key={dot.id} x={`${dot.x}%`} y={dot.y} overflow="visible">
                    {dot.isOff ? (
                      <rect x={-5} y={-5} width={10} height={10} transform="rotate(45)" fill={tokens.brick} stroke={tokens.surface} strokeWidth="2" />
                    ) : (
                      <circle r={dot.id === reading?.id ? 6 : 4.5} fill={tokens.chart} stroke={tokens.surface} strokeWidth="2" />
                    )}
                  </svg>
                ))}
            </g>
          ))}
        </Box>
        {reading && (
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              top: 4,
              ...(reading.x > 60 ? { right: `${100 - reading.x}%`, mr: 1.25 } : { left: `${reading.x}%`, ml: 1.25 }),
              px: 1.25,
              py: 0.75,
              width: 'max-content',
              maxWidth: 240,
              borderRadius: '6px',
              bgcolor: tokens.night,
              color: 'common.white',
              fontSize: '0.8rem',
              lineHeight: 1.45,
              pointerEvents: 'none',
              zIndex: 1,
            }}
          >
            <strong>{names.map((name, i) => Number.isFinite(reading.values[i]) && [name, reading.values[i]].filter(Boolean).join(' ')).filter(Boolean).join(', ')} {unit}</strong>
            <Box>{formatPastMoment(reading.at)}</Box>
            {reading.note && <Box>{reading.note}</Box>}
          </Box>
        )}
      </Box>

      <Box aria-hidden sx={{ position: 'relative', minWidth: names.length > 1 ? 76 : 40, height: HEIGHT, fontSize: '0.8rem', lineHeight: 1 }}>
        {ends.map(({ name, y, value }) => (
          <Box key={name} component="span" sx={{ position: 'absolute', left: 0, top: y, transform: 'translateY(-50%)', whiteSpace: 'nowrap' }}>
            <strong>{value}</strong> {name}
          </Box>
        ))}
      </Box>

      <Box sx={{ gridColumn: 2, display: 'flex', justifyContent: length ? 'space-between' : 'center', mt: 1, fontSize: '0.75rem', color: 'text.secondary' }}>
        <span>{length && formatPastDay(points[0].at) === formatPastDay(points.at(-1).at) ? formatPastMoment(points[0].at) : formatPastDay(points[0].at)}</span>
        {length > 0 && <span>{formatPastDay(points[0].at) === formatPastDay(points.at(-1).at) ? formatPastMoment(points.at(-1).at) : formatPastDay(points.at(-1).at)}</span>}
      </Box>
      {limits.length > 0 && (
        <Typography variant="body2" color="textSecondary" sx={{ gridColumn: 2, mt: 0.5 }}>
          Shaded: normal{limits.length === 2 ? ` from ${normal.low} to ${normal.high}` : normal.low === null ? ` up to ${normal.high}` : ` from ${normal.low}`} {unit}
        </Typography>
      )}
    </Box>
  )
}

export default TrendChart
