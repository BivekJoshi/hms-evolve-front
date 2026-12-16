import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined'
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined'
import { useAuth } from '../../hooks/useAuth.js'
import { fonts, tokens } from '../../theme/tokens.js'

/** The recovery codes, the only time they can be seen. */
function RecoveryCodes({ codes }) {
  const { user } = useAuth()
  const [copied, setCopied] = useState(null) // true, false when the browser refused, null before
  const text = `HMS Evolve recovery codes for ${user.email}. Each works once.\n\n${codes.join('\n')}\n`

  const copy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(() => setCopied(true), () => setCopied(false))

  const save = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: 'hms-evolve-recovery-codes.txt' })
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <Typography sx={{ mb: 2 }}>
        If you don’t have your phone, one of these signs you in. Each works once. Write them down or print them, and keep them away from this computer. You won’t see them again.
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 2, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, bgcolor: tokens.wash, border: `1px solid ${tokens.line}`, borderRadius: 2, fontFamily: fonts.mono, fontSize: { xs: '0.95rem', sm: '1.05rem' }, textAlign: 'center' }}>
        {codes.map((code) => <li key={code}>{code}</li>)}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
        <Button size="small" variant="outlined" startIcon={<ContentCopyOutlined />} onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
        <Button size="small" variant="outlined" startIcon={<FileDownloadOutlined />} onClick={save}>Save as a file</Button>
      </Box>
      {copied === false && <Alert severity="warning" sx={{ mt: 1.5 }}>The browser doesn’t allow copying here. Save them as a file or write them down.</Alert>}
    </>
  )
}

export default RecoveryCodes
