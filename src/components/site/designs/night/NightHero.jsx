import { useState } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DayDial from './DayDial.jsx'
import HeroActions from '../../HeroActions.jsx'
import HospitalDrawing from '../../HospitalDrawing.jsx'
import { standing, telLink, todayRows } from '../../../../helper/site.js'
import { useMinute } from '../../../../hooks/useMinute.js'
import { tokens } from '../../../../theme/tokens.js'

const MOST_ROWS = 6 // rings that fit around the clock

/** In the middle of the dial. */
function wordsFor(rows) {
  const here = rows.filter((row) => row.state === 'NOW').length
  if (here > 0) return `${here} ${here === 1 ? 'doctor' : 'doctors'} here now`
  return rows.some((row) => row.state === 'LATER') ? 'Doctors come later today' : 'No more doctors’ hours today'
}

function Today({ rows, minute, lit, onLight, total, phone }) {
  return (
    <Container component="section" aria-labelledby="today" maxWidth="lg" sx={{ pb: { xs: 4, md: 6 } }}>
      <Typography id="today" variant="h3" component="h2">Seeing patients today</Typography>
      <Box component="ul" onPointerLeave={() => onLight(null)} sx={{ listStyle: 'none', m: 0, mt: 2, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 1.5 }}>
        {rows.map((row) => (
          <Box key={row.key} component="li" onPointerEnter={() => onLight(row.key)} sx={{ p: 2, borderRadius: 4, bgcolor: tokens.surface, outline: lit === row.key ? `2px solid ${tokens.lineStrong}` : 'none' }}>
            <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
            <Typography variant="body2" color="textSecondary">{[row.department, standing(row, minute)].filter(Boolean).join(', ')}</Typography>
            <Box aria-hidden sx={{ mt: 1.25, height: 4, width: 44, borderRadius: 2, bgcolor: { NOW: tokens.accent, LATER: tokens.ward, DONE: tokens.lineStrong }[row.state] }} />
          </Box>
        ))}
      </Box>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
        {total > rows.length && <>And {total - rows.length} more. <Link href="#doctors">See all doctors</Link>. </>}
        Times can change on the day.
        {phone && <> Call <Link href={telLink(phone)}>{phone}</Link> before you set out.</>}
      </Typography>
    </Container>
  )
}

/** The headline beside a dial of the hospital's whole day and night, where the clock stands now. Until doctors are shown, the hospital itself at night. */
function NightHero({ name, page, cover, parts }) {
  const minute = useMinute()
  const [lit, setLit] = useState(null)
  const all = todayRows(page.today.turns, minute)
  const rows = all.slice(0, MOST_ROWS)
  const hasDoctors = page.doctors.length > 0
  const isBeside = hasDoctors || !cover // else the picture below is enough

  return (
    <>
      <Container component="section" maxWidth="lg" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: isBeside ? 'minmax(0, 1.15fr) minmax(0, 1fr)' : 'minmax(0, 1fr)' }, columnGap: { md: 8, lg: 11 }, rowGap: 9, alignItems: 'center', py: { xs: 6, md: 11 } }}>
        <Box>
          <Typography variant="h1" sx={{ maxWidth: isBeside ? '14ch' : '20ch', textWrap: 'balance', overflowWrap: 'break-word' }}>{page.headline ?? name}</Typography>
          {page.intro && <Typography color="textSecondary" sx={{ mt: 3, maxWidth: 540, fontSize: { xs: '1.15rem', md: '1.25rem' }, whiteSpace: 'pre-line' }}>{page.intro}</Typography>}
          <HeroActions page={page} parts={parts} sx={{ mt: 4.5 }} />
        </Box>
        {hasDoctors && <DayDial rows={rows} minute={minute} words={wordsFor(all)} lit={lit} />}
        {!hasDoctors && !cover && <HospitalDrawing ground={tokens.surface} mark={tokens.ward} sx={{ maxWidth: 460, mx: 'auto', aspectRatio: '1', borderRadius: '50%' }} />}
      </Container>
      {rows.length > 0 && <Today rows={rows} minute={minute} lit={lit} onLight={setLit} total={all.length} phone={page.phone} />}
      {cover && <Container maxWidth="lg"><Box component="img" crossOrigin="use-credentials" src={cover} alt="" sx={{ display: 'block', width: '100%', aspectRatio: { xs: '4 / 3', md: '21 / 9' }, objectFit: 'cover', borderRadius: 7 }} /></Container>}
    </>
  )
}

export default NightHero
