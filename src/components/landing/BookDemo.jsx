import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import SectionHeading from '../common/SectionHeading.jsx'
import BookDemoForm from '../../form/BookDemoForm.jsx'
import { tokens } from '../../theme/tokens.js'

function BookDemo() {
  return (
    <Box
      id="book-demo"
      component="section"
      sx={{ py: { xs: 8, md: 12 }, bgcolor: tokens.night, color: '#FFFFFF', scrollMarginTop: 64 }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' },
            gap: { xs: 2, md: 8 },
            alignItems: 'end',
          }}
        >
          <SectionHeading
            inverted
            eyebrow="Book a demo"
            title="See HMS Evolve with your own wards"
            description="We set the demo up with your departments and bed layout, then walk your team through a patient's day."
            sx={{ mb: { xs: 2, md: 0 } }}
          />
          <BookDemoForm />
        </Box>
      </Container>
    </Box>
  )
}

export default BookDemo
