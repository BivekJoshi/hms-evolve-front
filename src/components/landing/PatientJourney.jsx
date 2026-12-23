import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { JOURNEY_STEPS as steps } from '../../constants/landing.js'
import { NAV_HEIGHT } from '../../constants/navigation.js'
import { tokens } from '../../theme/tokens.js'
import SectionHeading from '../common/SectionHeading.jsx'
import Reveal from './Reveal.jsx'

const MARKER = 40
const GAP = 28

function PatientJourney() {
  return (
    <Container id="journey" component="section" maxWidth="lg" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: NAV_HEIGHT }}>
      <Reveal>
        <SectionHeading
          title="From the front desk to discharge"
          description="Every step adds to the same record, and the next person reads on from there."
        />
      </Reveal>

      <Box
        component="ol"
        sx={{
          listStyle: 'none',
          p: 0,
          m: 0,
          mt: { xs: 5, md: 9 },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${steps.length}, minmax(0, 1fr))` },
          columnGap: `${GAP}px`,
        }}
      >
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1
          return (
            <Reveal
              as="li"
              key={step.title}
              order={index}
              sx={{
                position: 'relative',
                display: { xs: 'grid', md: 'block' },
                gridTemplateColumns: `${MARKER}px minmax(0, 1fr)`,
                columnGap: 2.5,
                pb: { xs: isLast ? 0 : 4.5, md: 0 },
                // The line to the next step.
                '&::after': isLast
                  ? undefined
                  : {
                      content: '""',
                      position: 'absolute',
                      bgcolor: tokens.lineStrong,
                      top: { xs: MARKER + 8, md: MARKER / 2 },
                      bottom: { xs: 8, md: 'auto' },
                      left: { xs: MARKER / 2, md: MARKER + 12 },
                      right: { xs: 'auto', md: 12 - GAP },
                      width: { xs: '1px', md: 'auto' },
                      height: { xs: 'auto', md: '1px' },
                    },
              }}
            >
              <Box
                aria-hidden
                sx={{
                  width: MARKER,
                  height: MARKER,
                  mb: { md: 3 },
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  border: `1px solid ${tokens.ward}`,
                  typography: 'h3',
                  fontSize: '1rem',
                  color: 'primary.main',
                }}
              >
                {index + 1}
              </Box>
              <Box>
                <Typography variant="h3" sx={{ pt: { xs: 0.75, md: 0 } }}>
                  {step.title}
                </Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mt: 0.75, fontSize: '1rem', maxWidth: { xs: 420, md: 210 } }}>
                  {step.text}
                </Typography>
              </Box>
            </Reveal>
          )
        })}
      </Box>
    </Container>
  )
}

export default PatientJourney
