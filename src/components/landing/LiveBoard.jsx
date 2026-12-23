import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import SectionHeading from '../common/SectionHeading.jsx'
import Reveal from './Reveal.jsx'
import WardBoard from './WardBoard.jsx'

function LiveBoard() {
  return (
    <Container component="section" maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.25fr)' }, gap: { xs: 5, md: 9 }, alignItems: 'center' }}>
        <Reveal>
          <SectionHeading
            title="The whole ward at a glance"
            description="The board shows which beds are taken, being cleaned or free. When a nurse marks one clean, admissions sees it free straight away."
          />
        </Reveal>
        <Reveal order={1}>
          <WardBoard />
        </Reveal>
      </Box>
    </Container>
  )
}

export default LiveBoard
