import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import SectionHeading from '../common/SectionHeading.jsx'
import { MODULES } from '../../constants/landing.js'
import { tokens } from '../../theme/tokens.js'

function Modules() {
  return (
    <Box
      id="modules"
      component="section"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: 'background.paper',
        borderBlock: `1px solid ${tokens.line}`,
        scrollMarginTop: 64,
      }}
    >
      <Container maxWidth="lg">
        <SectionHeading
          eyebrow="Modules"
          title="One system from reception to billing"
          description="Each department works in its own screen, on the same patient record."
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            columnGap: 4,
            rowGap: { xs: 4, md: 6 },
          }}
        >
          {MODULES.map(({ icon: Icon, title, text }) => (
            <Box key={title} sx={{ pt: 3, borderTop: `1px solid ${tokens.line}` }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  mb: 2,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  bgcolor: tokens.wardTint,
                  color: 'primary.main',
                }}
              >
                <Icon aria-hidden />
              </Box>
              <Typography variant="h3" sx={{ mb: 1 }}>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  )
}

export default Modules
