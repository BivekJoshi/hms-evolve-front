import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import * as m from 'motion/react-m'

const come = (order) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay: 0.1 + order * 0.12, ease: [0.16, 1, 0.3, 1] },
})

function HeroText() {
  return (
    <Box sx={{ maxWidth: 600 }}>
      <m.div {...come(0)}>
        <Typography variant="h1">
          Every bed, every patient, one board.
        </Typography>
      </m.div>
      <m.div {...come(1)}>
        <Typography variant="body1" color="textSecondary" sx={{ mt: { xs: 2, md: 3.5 }, maxWidth: 430 }}>
          HMS Evolve is the hospital system that connects the front desk, wards, pharmacy and billing.
        </Typography>
      </m.div>
      <m.div {...come(2)}>
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ mt: { xs: 2.5, md: 4.5 }, flexWrap: 'wrap' }}>
          <Button variant="contained" size="large" href="#book-demo">
            Book a demo
          </Button>
          <Button variant="outlined" size="large" href="#modules">
            See what it covers
          </Button>
        </Stack>
      </m.div>
    </Box>
  )
}

export default HeroText
