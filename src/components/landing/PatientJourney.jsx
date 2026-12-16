import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import SectionHeading from '../common/SectionHeading.jsx'
import { JOURNEY_STEPS as steps } from '../../constants/landing.js'
import { fonts, tokens } from '../../theme/tokens.js'

const MARKER = 36
const GAP = 24

function PatientJourney() {
  return (
    <Box id="journey" component="section" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 64 }}>
      <Container maxWidth="lg">
        <SectionHeading
          eyebrow="How it works"
          title="Follow a patient from the front desk to discharge"
          description="Every step adds to the same record, so the next person already has what they need."
        />

        <Box
          component="ol"
          sx={{
            listStyle: 'none',
            p: 0,
            m: 0,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: `repeat(${steps.length}, 1fr)` },
            columnGap: `${GAP}px`,
          }}
        >
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1
            return (
              <Box
                component="li"
                key={step.title}
                sx={{
                  position: 'relative',
                  display: { xs: 'grid', md: 'block' },
                  gridTemplateColumns: `${MARKER}px 1fr`,
                  columnGap: 2,
                  pb: { xs: isLast ? 0 : 4, md: 0 },
                  '&::after': isLast
                    ? undefined
                    : {
                        content: '""',
                        position: 'absolute',
                        bgcolor: tokens.ward,
                        top: { xs: MARKER, md: MARKER / 2 - 1 },
                        bottom: { xs: 0, md: 'auto' },
                        left: { xs: MARKER / 2 - 1, md: MARKER },
                        right: { xs: 'auto', md: -GAP },
                        width: { xs: 2, md: 'auto' },
                        height: { xs: 'auto', md: 2 },
                      },
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: MARKER,
                    height: MARKER,
                    mb: { md: 2.5 },
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    fontFamily: fonts.mono,
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  {index + 1}
                </Box>
                <Box>
                  <Typography variant="h3" sx={{ mb: 0.75, pt: { xs: 0.75, md: 0 } }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ maxWidth: { md: 200 } }}>
                    {step.text}
                  </Typography>
                </Box>
              </Box>
            )
          })}
        </Box>
      </Container>
    </Box>
  )
}

export default PatientJourney
