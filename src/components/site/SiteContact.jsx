import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import MessageForm from './MessageForm.jsx'
import { mapLink, telLink } from '../../helper/site.js'
import { tokens } from '../../theme/tokens.js'

/** Where the hospital is, when it is open and how to reach it: only what it filled in. And a form to write to it, if it wants that. */
function SiteContact({ name, page }) {
  const { address, openingHours, phone, emergencyPhone, email, takesMessages } = page
  const rows = [
    address && { label: 'Address', value: address, link: { href: mapLink(name, address), target: '_blank', rel: 'noopener', children: 'Open in Google Maps' } },
    openingHours && { label: 'Open', value: openingHours },
    phone && { label: 'Phone', link: { href: telLink(phone), children: phone } },
    emergencyPhone && { label: 'Emergency', link: { href: telLink(emergencyPhone), children: emergencyPhone } },
    email && { label: 'Email', link: { href: `mailto:${email}`, children: email } },
  ].filter(Boolean)

  return (
    <>
      <Box component="dl" sx={{ m: 0 }}>
        {rows.map(({ label, value, link }) => (
          <Box key={label} sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '180px minmax(0, 1fr)' }, py: 2, borderTop: `1px solid ${tokens.lineStrong}` }}>
            <Typography component="dt" color="textSecondary">{label}</Typography>
            <Box component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
              {value && <Typography sx={{ fontSize: '1.2rem', whiteSpace: 'pre-line' }}>{value}</Typography>}
              {link && <Link {...link} sx={value ? undefined : { fontSize: '1.2rem', fontWeight: 600 }} />}
            </Box>
          </Box>
        ))}
      </Box>
      {takesMessages && <MessageForm urgentPhone={emergencyPhone ?? phone} sx={{ mt: rows.length > 0 ? 5 : 0 }} />}
    </>
  )
}

export default SiteContact
