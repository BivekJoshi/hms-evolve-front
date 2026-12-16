import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

const HEIGHT = 168

/** Round steps from below the lowest value to above the highest, zero always among them. */
function readScale(values) {
  const high = Math.max(0, ...values)
  const low = Math.min(0, ...values)
  const rough = (high - low || 1000) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((times) => times * power).find((size) => size >= rough)
  const first = Math.floor(low / step)
  const last = Math.max(Math.ceil(high / step), first + 1)
  return { min: first * step, max: last * step, ticks: Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step) }
}

/**
 * Upright bars from zero, for one kind of number. `bars` are `{ key, value, label, title,
 * note }`: `label` stands under the bar, `title` and `note` show on pointing at it; without a
 * `value` there is a gap. `sayTick` writes the scale, `summary` is what a screen reader says,
 * and `strongLast` marks the last one, for days that end with today.
 */
function ColumnChart({ bars, sayTick = String, summary, strongLast = false }) {
  const { min, max, ticks } = readScale(bars.map((bar) => bar.value ?? 0))
  const at = (value) => ((value - min) / (max - min)) * 100 // percent up from the bottom
  const zero = at(0)
  const isStrong = (i) => strongLast && i === bars.length - 1

  return (
    <Box role="img" aria-label={summary} sx={{ display: 'flex', gap: 1.25, pt: 1 }}>
      <Box aria-hidden sx={{ position: 'relative', width: 40, height: HEIGHT, flexShrink: 0 }}>
        {ticks.map((tick) => (
          <Typography key={tick} component="span" sx={{ position: 'absolute', right: 0, bottom: `${at(tick)}%`, transform: 'translateY(50%)', fontSize: '0.75rem', lineHeight: 1, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
            {sayTick(tick)}
          </Typography>
        ))}
      </Box>
      <Box aria-hidden sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ position: 'relative', height: HEIGHT }}>
          {ticks.map((tick) => (
            <Box key={tick} sx={{ position: 'absolute', left: 0, right: 0, bottom: `${at(tick)}%`, borderTop: `1px solid ${tick === 0 ? tokens.lineStrong : tokens.lineSoft}` }} />
          ))}
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
            {bars.map(({ key, value, title, note }) => {
              const size = Math.abs(at(value ?? 0) - zero)
              const isBelow = value < 0
              return (
                <Tooltip key={key} placement="top" title={<><strong>{title}</strong><br />{note}</>}>
                  {/* The whole column answers the pointer, not only the bar. */}
                  <Box sx={{ position: 'relative', '&:hover .hms-bar': { bgcolor: 'primary.main' }, '&:hover': { bgcolor: 'rgba(20, 35, 43, 0.03)' } }}>
                    <Box
                      className="hms-bar"
                      sx={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 'min(24px, calc(100% - 4px))',
                        height: `${size}%`,
                        bottom: `${isBelow ? zero - size : zero}%`,
                        bgcolor: tokens.chart,
                        borderRadius: isBelow ? '0 0 4px 4px' : '4px 4px 0 0',
                      }}
                    />
                  </Box>
                </Tooltip>
              )
            })}
          </Box>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`, mt: 0.75 }}>
          {bars.map(({ key, label }, i) => (
            <Typography key={key} component="span" sx={{ fontSize: '0.75rem', lineHeight: 1.4, textAlign: 'center', color: isStrong(i) ? 'text.primary' : 'text.secondary', fontWeight: isStrong(i) ? 600 : 400 }}>
              {label}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  )
}

export default ColumnChart
