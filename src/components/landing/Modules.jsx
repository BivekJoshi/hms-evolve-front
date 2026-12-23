import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { MODULES } from '../../constants/landing.js'
import { NAV_HEIGHT } from '../../constants/navigation.js'
import { tokens } from '../../theme/tokens.js'
import SectionHeading from '../common/SectionHeading.jsx'
import Reveal from './Reveal.jsx'

function Modules() {
  return (
    <Container id="modules" component="section" maxWidth="lg" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: NAV_HEIGHT }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.25fr)' }, gap: { xs: 5, md: 9 }, alignItems: 'start' }}>
        <Reveal sx={{ position: { md: 'sticky' }, top: NAV_HEIGHT + 56 }}>
          <SectionHeading title="One system from reception to billing" description="Each department works in its own screen, on the same patient record." />
        </Reveal>

        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {MODULES.map(({ id, icon: Icon, title, text }) => (
            <Reveal
              key={id}
              as="li"
              sx={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0, 1fr)',
                columnGap: { xs: 2.5, sm: 3.5 },
                py: { xs: 3, md: 3.75 },
                borderTop: `1px solid ${tokens.line}`,
                '&:last-of-type': { borderBottom: `1px solid ${tokens.line}` },
              }}
            >
              <Icon aria-hidden sx={{ mt: 0.25, color: 'primary.main' }} />
              <Box>
                <Typography variant="h3">{title}</Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mt: 0.75, maxWidth: 480, fontSize: '1rem' }}>
                  {text}
                </Typography>
              </Box>
            </Reveal>
          ))}
        </Box>
      </Box>
    </Container>
  )
}

export default Modules
