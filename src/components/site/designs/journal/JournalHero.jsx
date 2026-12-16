import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import HeroActions from '../../HeroActions.jsx'
import { standing, telLink, todayRows } from '../../../../helper/site.js'
import { useMinute } from '../../../../hooks/useMinute.js'
import { tokens } from '../../../../theme/tokens.js'
import { formatLongDay } from '../../../../utils/hospitalTime.js'

const MOST_ROWS = 10

/** A name, dots, and the hours: the way a doctor stands on the board at a hospital's door. */
function Line({ row, minute }) {
  const isNow = row.state === 'NOW'
  return (
    <Box component="li" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, max-content) minmax(32px, 1fr) max-content' }, alignItems: 'baseline', columnGap: 1.5, py: { xs: 1.25, sm: 0.9 }, color: row.state === 'DONE' ? 'text.secondary' : undefined }}>
      <Typography variant="h3" component="span">
        {row.name}
        {row.department && <Typography component="span" color="textSecondary" sx={{ ml: 1.25, fontSize: '1rem' }}>{row.department}</Typography>}
      </Typography>
      <Box aria-hidden sx={{ display: { xs: 'none', sm: 'block' }, height: 4, mb: 0.25, backgroundImage: `radial-gradient(circle, ${tokens.lineStrong} 1.4px, transparent 1.6px)`, backgroundSize: '9px 4px', backgroundPosition: 'left center' }} />
      <Typography component="span" sx={{ fontVariantNumeric: 'tabular-nums', ...(isNow && { color: 'primary.main', fontWeight: 700 }) }}>{standing(row, minute)}</Typography>
    </Box>
  )
}

/** The doctors' register for today. */
function Register({ today, phone }) {
  const minute = useMinute()
  const rows = todayRows(today.turns, minute)
  return (
    <Box component="section" aria-labelledby="today" sx={{ mt: { xs: 5, md: 8 }, pt: { xs: 3, md: 4 }, borderTop: `3px solid ${tokens.ward}` }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 3, rowGap: 0.5, mb: 2 }}>
        <Typography id="today" variant="h2" sx={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>Seeing patients today</Typography>
        <Typography color="textSecondary">{formatLongDay(today.day)}</Typography>
      </Box>
      {rows.length === 0 ? (
        <Typography>No doctor has hours today. See who works on other days below{phone ? ', or call us.' : '.'}</Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>{rows.slice(0, MOST_ROWS).map((row) => <Line key={row.key} row={row} minute={minute} />)}</Box>
      )}
      <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
        {rows.length > MOST_ROWS && <>And {rows.length - MOST_ROWS} more. <Link href="#doctors">See all doctors</Link>. </>}
        Times can change on the day.
        {phone && <> Call <Link href={telLink(phone)}>{phone}</Link> before you set out.</>}
      </Typography>
    </Box>
  )
}

/** The headline in the hospital's colour, large, its picture standing beside it like a plate in a book, and the register under both. */
function JournalHero({ name, page, cover, parts }) {
  return (
    <Box component="section" sx={{ pt: { xs: 5, md: 9 }, pb: { xs: 2, md: 4 } }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: cover ? 'minmax(0, 1.35fr) minmax(0, 1fr)' : 'minmax(0, 1fr)' }, columnGap: 8, rowGap: 4, alignItems: 'center' }}>
          <Box>
            <Typography variant="h1" sx={{ maxWidth: cover ? '15ch' : '20ch', color: 'primary.main', textWrap: 'balance', overflowWrap: 'break-word' }}>{page.headline ?? name}</Typography>
            {page.intro && <Typography sx={{ mt: 3, maxWidth: '36em', fontSize: { xs: '1.15rem', md: '1.3rem' }, lineHeight: 1.55, whiteSpace: 'pre-line' }}>{page.intro}</Typography>}
            <HeroActions page={page} parts={parts} sx={{ mt: 4 }} />
          </Box>
          {cover && <Box component="img" crossOrigin="use-credentials" src={cover} alt="" sx={{ display: 'block', width: '100%', aspectRatio: { xs: '4 / 3', md: '4 / 5' }, maxHeight: 620, objectFit: 'cover', borderRadius: 1 }} />}
        </Box>
        {page.doctors.length > 0 && <Register today={page.today} phone={page.phone} />}
      </Container>
    </Box>
  )
}

export default JournalHero
