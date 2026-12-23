import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined'
import { addressOf, USES_ADDRESSES } from '../../config/env.js'
import { copyText } from '../../helper/copyText.js'
import { fonts, tokens } from '../../theme/tokens.js'

/** The address people find the hospital at, to open and to copy. */
function WebAddress({ slug }) {
  const [copied, setCopied] = useState(false)
  const address = USES_ADDRESSES ? addressOf(slug) : window.location.origin
  return (
    <>
      <Typography sx={{ mb: 1.5, p: 1.5, fontFamily: fonts.mono, fontSize: '0.85rem', overflowWrap: 'anywhere', border: `1px solid ${tokens.line}`, borderRadius: 1, bgcolor: tokens.wash }}>{address}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="outlined" startIcon={<OpenInNewOutlined />} href={address} target="_blank" rel="noopener">Open</Button>
        <Button color="inherit" onClick={() => copyText(address).then(setCopied)}>{copied ? 'Copied' : 'Copy address'}</Button>
      </Box>
    </>
  )
}

export default WebAddress
