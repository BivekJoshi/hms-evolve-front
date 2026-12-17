import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import HeroActions from '../../HeroActions.jsx'
import HeroPicture from '../../HeroPicture.jsx'
import TodayBoard from './TodayBoard.jsx'
import { onPanel } from '../../../../theme/grounds.js'
import { tokens } from '../../../../theme/tokens.js'

/**
 * The hospital's colour with its headline on it, and its picture running to the edge of
 * the screen. Today's doctors stand over its foot.
 */
function BoardHero({ name, page, cover, parts }) {
  const hasDoctors = page.doctors.length > 0
  return (
    <>
      <Box component="section" sx={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', display: { md: 'grid' }, gridTemplateColumns: { md: 'minmax(0, 1.1fr) minmax(0, 1fr)' }, minHeight: { md: 'clamp(460px, 40vw, 680px)' }, ...onPanel }}>
        {/* The text keeps to the left half, but starts where the rest of the page starts. */}
        <Container
          maxWidth={false}
          sx={{
            position: 'relative',
            zIndex: 1, // over the drawing's land
            m: 0,
            pl: { md: 'max(24px, calc((100vw - 1200px) / 2 + 24px))' },
            pr: { md: 6 },
            pt: { xs: 5, md: 9 },
            pb: { xs: 5, md: hasDoctors ? 16 : cover ? 9 : 14 }, // clear of the board below, or of the drawing's lawn
            alignSelf: 'center',
          }}
        >
          <Typography variant="h1" sx={{ maxWidth: '18ch', fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)', lineHeight: 0.98, textWrap: 'balance', overflowWrap: 'break-word' }}>{page.headline ?? name}</Typography>
          {page.intro && <Typography color="textSecondary" sx={{ mt: 2.5, maxWidth: 560, fontSize: { md: '1.15rem' }, whiteSpace: 'pre-line' }}>{page.intro}</Typography>}
          <HeroActions page={page} parts={parts} sx={{ mt: 4 }} />
        </Container>
        {/* Beside the text it is as high as the section, and never makes it higher. */}
        <HeroPicture cover={cover} ground={tokens.panel} mark="#FFFFFF" isOpen sx={{ height: { xs: hasDoctors ? 250 : 210, sm: hasDoctors ? 340 : 300, md: 0 }, minHeight: { md: '100%' } }} />
      </Box>
      {hasDoctors && <TodayBoard today={page.today} phone={page.phone} />}
    </>
  )
}

export default BoardHero
