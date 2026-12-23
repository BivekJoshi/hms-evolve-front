import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { dayScale, nameHour, standing, telLink, todayRows } from '../../../../helper/site.js'
import { useMinute } from '../../../../hooks/useMinute.js'
import { fonts, tokens } from '../../../../theme/tokens.js'
import { formatLongDay } from '../../../../utils/hospitalTime.js'

const MOST_ROWS = 8

const COLUMNS = { display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 270px) minmax(0, 1fr)' }, columnGap: 3 }

function Row({ row, minute, share }) {
  const { name, department, state, turns } = row
  const isDone = state === 'DONE'
  return (
    <Box component="li" sx={{ ...COLUMNS, alignItems: 'center', rowGap: 1, py: 1.5 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, lineHeight: 1.3, color: isDone ? 'text.secondary' : undefined }}>{name}</Typography>
        <Typography variant="body2" color="textSecondary">{[department, standing(row, minute)].filter(Boolean).join(' · ')}</Typography>
      </Box>
      {/* The same times, drawn */}
      <Box aria-hidden sx={{ position: 'relative', height: { xs: 14, md: 30 } }}>
        {turns.map(({ from, until }) => (
          <Box
            key={from}
            sx={{
              position: 'absolute',
              insetBlock: 0,
              left: `${share(from)}%`,
              width: `${share(until) - share(from)}%`,
              borderRadius: '6px',
              border: '1px solid',
              borderColor: until <= minute ? tokens.line : 'primary.main',
              bgcolor: until <= minute ? tokens.lineSoft : from <= minute ? 'primary.main' : 'primary.tint',
            }}
          />
        ))}
      </Box>
    </Box>
  )
}

/**
 * Who sees patients today, drawn along the day with a line where the clock stands:
 * the board by the front desk, for someone deciding whether to set out. It stands
 * over the foot of the coloured part above (BoardHero.jsx).
 */
function TodayBoard({ today, phone }) {
  const minute = useMinute()
  const rows = todayRows(today.turns, minute)
  const shown = rows.slice(0, MOST_ROWS)
  const scale = rows.length > 0 && dayScale(today.turns)
  const share = (at) => ((at - scale.from) / (scale.until - scale.from)) * 100
  const isDay = scale && minute >= scale.from && minute <= scale.until

  return (
    <Container component="section" aria-labelledby="today" maxWidth="lg" sx={{ position: 'relative', mt: { xs: -6, md: -9 } }}>
      <Paper elevation={0} sx={{ px: { xs: 2, sm: 3.5 }, pt: { xs: 2.5, sm: 3 }, pb: 2, border: `1px solid ${tokens.line}`, boxShadow: '0 24px 48px -28px rgba(20, 35, 43, 0.4)' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 3, rowGap: 0.5 }}>
          <Typography id="today" component="h2" sx={{ fontFamily: fonts.display, fontStretch: '80%', fontWeight: 700, fontSize: { xs: '1.6rem', sm: '2rem' }, lineHeight: 1.1, letterSpacing: '-0.015em' }}>
            Who sees patients today
          </Typography>
          <Typography color="textSecondary">{formatLongDay(today.day, 'AD')}</Typography>
        </Box>

        {rows.length === 0 && <Typography sx={{ py: 2 }}>No doctor has hours today. See who works on other days below{phone ? ', or call us.' : '.'}</Typography>}

        {scale && (
          <Box sx={{ position: 'relative', mt: 2 }}>
            {/* The hours, and the clock's line, stand behind the bars in the second column. */}
            <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', ...COLUMNS }}>
              <Box sx={{ display: { xs: 'none', md: 'block' } }} />
              <Box sx={{ position: 'relative' }}>
                {scale.marks.map((mark, index) => (
                  <Box key={mark} sx={{ position: 'absolute', insetBlock: 0, left: `${share(mark)}%`, pl: 0.75, borderLeft: { md: `1px solid ${tokens.lineSoft}` }, color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.5, whiteSpace: 'nowrap', ...(index % 2 === 1 && { '& > span': { display: { xs: 'none', sm: 'inline' } } }) }}>
                    <span>{nameHour(mark)}</span>
                  </Box>
                ))}
                {isDay && <Box sx={{ position: 'absolute', top: 24, bottom: 0, left: `${share(minute)}%`, width: 2, ml: '-1px', bgcolor: tokens.accent, zIndex: 1, display: { xs: 'none', md: 'block' } }} />}
              </Box>
            </Box>
            <Box component="ul" sx={{ position: 'relative', listStyle: 'none', m: 0, p: 0, pt: 3 }}>
              {shown.map((row) => <Row key={row.key} row={row} minute={minute} share={share} />)}
            </Box>
          </Box>
        )}

        <Typography variant="body2" color="textSecondary" sx={{ mt: 1, pt: 1.5, borderTop: `1px solid ${tokens.line}` }}>
          {rows.length > shown.length && <>And {rows.length - shown.length} more. <Link href="#doctors">See all doctors</Link>. </>}
          Times can change on the day.
          {phone && <> Call <Link href={telLink(phone)}>{phone}</Link> before you set out.</>}
        </Typography>
      </Paper>
    </Container>
  )
}

export default TodayBoard
