import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import HeroActions from '../../HeroActions.jsx'
import TodayBoard from './TodayBoard.jsx'
import { onPanel } from '../../../../theme/grounds.js'

/**
 * The hospital's colour with its headline on it and, where there is one, its picture
 * running to the edge of the screen. Today's doctors stand over its foot.
 */
function BoardHero({ name, page, cover, parts }) {
  const hasDoctors = page.doctors.length > 0
  return (
    <>
      <Box component="section" sx={{ position: 'relative', display: cover ? { md: 'grid' } : undefined, gridTemplateColumns: { md: 'minmax(0, 1.1fr) minmax(0, 1fr)' }, ...onPanel }}>
        {/* With a picture the text keeps to the left half, but starts where the rest of the page starts. */}
        <Container
          maxWidth={cover ? false : 'lg'}
          sx={{
            ...(cover && { pl: { md: 'max(24px, calc((100vw - 1200px) / 2 + 24px))' }, pr: { md: 6 }, m: 0 }),
            pt: { xs: 5, md: 9 },
            pb: { xs: cover ? 5 : hasDoctors ? 11 : 6, md: hasDoctors ? 16 : 9 },
            alignSelf: 'center',
          }}
        >
          <Typography variant="h1" sx={{ maxWidth: '18ch', fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)', lineHeight: 0.98, textWrap: 'balance', overflowWrap: 'break-word' }}>{page.headline ?? name}</Typography>
          {page.intro && <Typography color="textSecondary" sx={{ mt: 2.5, maxWidth: 560, fontSize: { md: '1.15rem' }, whiteSpace: 'pre-line' }}>{page.intro}</Typography>}
          <HeroActions page={page} parts={parts} sx={{ mt: 4 }} />
        </Container>
        {cover && <Box component="img" crossOrigin="use-credentials" src={cover} alt="" sx={{ display: 'block', width: '100%', height: { xs: hasDoctors ? 250 : 210, md: '100%' }, minHeight: { md: 460 }, maxHeight: { md: 680 }, objectFit: 'cover' }} />}
      </Box>
      {hasDoctors && <TodayBoard today={page.today} phone={page.phone} />}
    </>
  )
}

export default BoardHero
