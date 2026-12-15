import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import WardBoard from './WardBoard.jsx'

function Hero() {
  return (
    <Box id="top" component="section" sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 8, md: 12 } }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1.05fr' },
            gap: { xs: 6, md: 8 },
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="overline" component="p" color="primary" sx={{ mb: 2 }}>
              Hospital management system
            </Typography>
            <Typography variant="h1" sx={{ mb: 3 }}>
              Every bed, every patient, one board.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480, mb: 4 }}>
              HMS Evolve connects the front desk, wards, pharmacy and billing. When a nurse marks a
              bed clean, admissions sees it free straight away.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button variant="contained" size="large" href="#book-demo">
                Book a demo
              </Button>
              <Button variant="outlined" size="large" href="#modules" color="inherit">
                See what it covers
              </Button>
            </Stack>
          </Box>

          <WardBoard />
        </Box>
      </Container>
    </Box>
  )
}

export default Hero
