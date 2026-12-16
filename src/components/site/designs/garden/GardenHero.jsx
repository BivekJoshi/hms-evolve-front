import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import HeroActions from '../../HeroActions.jsx'
import { initialsOf, standing, telLink, todayRows } from '../../../../helper/site.js'
import { useMinute } from '../../../../hooks/useMinute.js'
import { onPanel } from '../../../../theme/grounds.js'
import { tokens } from '../../../../theme/tokens.js'

const MOST_ROWS = 4
const WIDE = 56
const TIGHT = 12
/** Every tile has one tight corner, the one that points to the middle: together they stand around it like houses around a courtyard. */
const corners = (tight) => ({ borderRadius: { xs: `${WIDE / 2}px`, md: ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'].map((corner) => `${corner === tight ? TIGHT : WIDE}px`).join(' ') } })

const Tile = ({ tight, sx, ...props }) => <Box {...props} sx={{ minWidth: 0, p: { xs: 3, md: 4 }, ...corners(tight), ...sx }} />

/** Who is in now, or comes next, by their initials. */
function TodayTile({ page, tight, sx }) {
  const minute = useMinute()
  const rows = todayRows(page.today.turns, minute)
  const shown = rows.slice(0, MOST_ROWS)
  return (
    <Tile component="section" aria-labelledby="today" tight={tight} sx={{ bgcolor: tokens.accentTint, ...sx }}>
      <Typography id="today" variant="h3" component="h2">Who sees patients today</Typography>
      {shown.length === 0 && <Typography sx={{ mt: 1 }}>No doctor has hours today. See who works on other days below.</Typography>}
      <Box component="ul" sx={{ listStyle: 'none', m: 0, mt: 2, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 1.75 }}>
        {shown.map((row) => {
          const isNow = row.state === 'NOW'
          return (
            <Box key={row.key} component="li" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
              <Box aria-hidden sx={{ flexShrink: 0, width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: '50%', fontWeight: 700, bgcolor: isNow ? tokens.accent : tokens.surface, color: isNow ? tokens.onAccent : tokens.slate }}>{initialsOf(row.name)}</Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, lineHeight: 1.3 }}>{row.name}</Typography>
                <Typography variant="body2" sx={{ color: isNow ? tokens.ink : tokens.slate }}>{standing(row, minute)}</Typography>
              </Box>
            </Box>
          )
        })}
      </Box>
      <Typography variant="body2" sx={{ mt: 2 }}>
        {rows.length > shown.length && <>And {rows.length - shown.length} more. </>}
        <Link href="#doctors" color="inherit">All doctors and their week</Link>
      </Typography>
    </Tile>
  )
}

function HoursTile({ page, tight, sx }) {
  return (
    <Tile tight={tight} sx={{ bgcolor: tokens.wardTint, ...sx }}>
      {page.openingHours && (
        <>
          <Typography variant="h3" component="h2">When we are open</Typography>
          <Typography sx={{ mt: 1, whiteSpace: 'pre-line' }}>{page.openingHours}</Typography>
        </>
      )}
      {page.phone && <Typography sx={{ mt: page.openingHours ? 2 : 0 }}>Call us: <Link href={telLink(page.phone)} sx={{ fontWeight: 700 }}>{page.phone}</Link></Typography>}
    </Tile>
  )
}

/** Four tiles around a courtyard: the hospital's words, its picture, today's doctors and its hours. A tile with nothing to say is left out, and its neighbour takes the room. */
function GardenHero({ name, page, cover, parts }) {
  const hasDoctors = page.doctors.length > 0
  const hasHours = Boolean(page.openingHours || page.phone)
  const full = { gridColumn: { md: '1 / -1' } }

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 1.5, md: 2 }, pb: { xs: 2, md: 4 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.55fr) minmax(0, 1fr)' }, gap: { xs: 1.5, md: 2 } }}>
      <Tile component="section" tight={cover || hasHours ? 'bottomRight' : null} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', px: { xs: 3, md: 6 }, py: { xs: 5, md: 8 }, minHeight: { md: 440 }, ...(!cover && full), ...onPanel }}>
        <Typography variant="h1" sx={{ maxWidth: '16ch', textWrap: 'balance', overflowWrap: 'break-word' }}>{page.headline ?? name}</Typography>
        {page.intro && <Typography color="textSecondary" sx={{ mt: 2, maxWidth: 560, fontSize: { md: '1.15rem' }, whiteSpace: 'pre-line' }}>{page.intro}</Typography>}
        <HeroActions page={page} parts={parts} sx={{ mt: 4 }} />
      </Tile>
      {cover && <Box component="img" crossOrigin="use-credentials" src={cover} alt="" sx={{ display: 'block', width: '100%', height: { xs: 240, md: '100%' }, minHeight: 0, objectFit: 'cover', ...corners('bottomLeft') }} />}
      {hasDoctors && <TodayTile page={page} tight="topRight" sx={hasHours ? undefined : full} />}
      {hasHours && <HoursTile page={page} tight="topLeft" sx={hasDoctors ? undefined : full} />}
    </Container>
  )
}

export default GardenHero
