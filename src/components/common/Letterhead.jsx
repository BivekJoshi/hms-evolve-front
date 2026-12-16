import Box from '@mui/material/Box'
import HospitalLogo from './HospitalLogo.jsx'

/**
 * The top of a printed paper: the hospital's logo, name, address and own line, then
 * `title`, what the paper is. `showPan` adds the tax number, for papers about money.
 */
function Letterhead({ hospital, title, showPan = false }) {
  const { name, address, phone, panVat, line, logoAt } = hospital
  return (
    <Box sx={{ borderBottom: '1.5px solid #000', pb: 1.5, mb: 2, textAlign: 'center' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5mm' }}>
        <HospitalLogo at={logoAt} height="18mm" maxWidth="45mm" />
        <Box>
          <Box sx={{ fontSize: '16pt', fontWeight: 700, lineHeight: 1.25 }}>{name}</Box>
          <Box>{[address, phone, showPan && panVat && `PAN/VAT ${panVat}`].filter(Boolean).join(' · ')}</Box>
          {line && <Box>{line}</Box>}
        </Box>
      </Box>
      {title && <Box sx={{ mt: 1, fontWeight: 700 }}>{title}</Box>}
    </Box>
  )
}

export default Letterhead
