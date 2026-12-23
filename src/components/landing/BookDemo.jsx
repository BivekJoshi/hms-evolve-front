import Container from '@mui/material/Container'
import { NAV_HEIGHT } from '../../constants/navigation.js'
import BookDemoForm from '../../form/BookDemoForm.jsx'
import { tokens } from '../../theme/tokens.js'
import SectionHeading from '../common/SectionHeading.jsx'
import Reveal from './Reveal.jsx'

function BookDemo() {
  return (
    <Container id="book-demo" component="section" maxWidth="lg" sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 9, md: 14 }, scrollMarginTop: NAV_HEIGHT }}>
      <Reveal
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.25fr) minmax(0, 1fr)' },
          gap: { xs: 4, md: 8 },
          alignItems: 'center',
          p: { xs: 3, sm: 5, md: 8 },
          borderRadius: { xs: 5, md: 7 },
          border: `1px solid ${tokens.line}`,
          // The same lamp as behind the bed.
          background: `radial-gradient(90% 130% at 100% 100%, rgb(242 166 90 / 0.14), transparent 65%), ${tokens.surface}`,
        }}
      >
        <SectionHeading
          title="See HMS Evolve with your own wards"
          description="We set the demo up with your departments and bed layout, then walk your team through a patient's day."
        />
        <BookDemoForm />
      </Reveal>
    </Container>
  )
}

export default BookDemo
