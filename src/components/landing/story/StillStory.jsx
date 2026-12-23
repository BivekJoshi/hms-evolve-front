import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import useMediaQuery from '@mui/material/useMediaQuery'
import { STORY } from '../../../constants/landing.js'
import SectionHeading from '../../common/SectionHeading.jsx'
import HeroText from '../HeroText.jsx'
import BedDrawing from './BedDrawing.jsx'

/** The same story with nothing that moves, for who asked for that, and for computers that can't draw the 3D. */
function StillStory() {
  const isWide = useMediaQuery((theme) => theme.breakpoints.up('md'), { noSsr: true })

  return (
    <>
      <Container id="top" component="section" maxWidth="lg" sx={{ py: { xs: 5, md: 10 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' }, gap: { xs: 5, md: 8 }, alignItems: 'center' }}>
          <HeroText />
          <BedDrawing sx={{ width: '100%', maxWidth: { xs: 320, md: 480 }, mx: 'auto' }} />
        </Box>
      </Container>

      <Container component="section" maxWidth="lg" sx={{ py: { xs: 7, md: 12 } }}>
        <SectionHeading title={STORY.apart.title} description={`${STORY.side.text} ${STORY.apart.text}`} />
        <BedDrawing view={isWide ? 'wide' : 'tall'} sx={{ width: { xs: '88%', md: '84%' }, maxWidth: { xs: 420, md: 'none' }, mx: 'auto', mt: { xs: 5, md: 8 }, mb: 7 }} />
        <SectionHeading title={STORY.whole.title} description={STORY.whole.text} sx={{ ml: { md: 'auto' }, mt: { xs: 10, md: 14 } }} />
      </Container>
    </>
  )
}

export default StillStory
