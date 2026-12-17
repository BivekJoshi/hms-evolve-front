import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import HospitalMark from './HospitalMark.jsx'
import { NETWORKS } from '../../constants/website.js'
import { menusOf } from '../../helper/site.js'
import { useLinkTo, useSiteView, useStaffDoor } from '../../hooks/useSiteView.js'
import { onNight } from '../../theme/grounds.js'

const row = { display: 'flex', flexWrap: 'wrap', columnGap: 3, rowGap: 1.25 }

/** The menu again, the hospital's other pages, and the way in for staff. */
function SiteFooter() {
  const { site: { name, page }, logo, design } = useSiteView()
  const { words, link } = useStaffDoor()
  const linkTo = useLinkTo()
  const social = NETWORKS.filter((network) => page.socialLinks[network.name]).map(({ name: network, label }) => ({ label, href: network === 'whatsapp' ? `https://wa.me/${page.socialLinks.whatsapp.slice(1)}` : page.socialLinks[network] }))

  return (
    <Box component="footer" sx={{ mt: 'auto', pt: { xs: 5, md: 7 }, pb: 4, ...onNight }}>
      <Container maxWidth="lg" sx={{ display: 'grid', gap: 4 }}>
        <Box sx={{ ...row, alignItems: 'center', justifyContent: 'space-between', rowGap: 3 }}>
          <HospitalMark name={name} logo={logo} inverted sx={design.header?.name} />
          {social.length > 0 && (
            <Box component="nav" aria-label="Elsewhere" sx={row}>
              {social.map(({ label, href }) => <Link key={label} {...linkTo(href)} color="inherit">{label}</Link>)}
            </Box>
          )}
        </Box>
        <Box component="nav" aria-label="At the foot of the page" sx={row}>
          {menusOf(page).footer.map(({ label, href }, index) => <Link key={`${href} ${index}`} {...linkTo(href)} color="inherit" underline="hover">{label}</Link>)}
        </Box>
        <Box sx={{ ...row, justifyContent: 'space-between', pt: 3, borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
          <Link {...link} color="inherit" variant="body2">{words}</Link>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Runs on HMS Evolve</Typography>
        </Box>
      </Container>
    </Box>
  )
}

export default SiteFooter
