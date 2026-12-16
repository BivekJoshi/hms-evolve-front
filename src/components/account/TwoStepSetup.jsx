import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import RecoveryCodes from './RecoveryCodes.jsx'
import QrCode from '../common/QrCode.jsx'
import CodeField from '../../form/CodeField.jsx'
import { useConfirmTwoStep, useStartTwoStep } from '../../hooks/useAuth.js'
import { fonts, tokens } from '../../theme/tokens.js'

/** "ABCD EFGH …", easier to type over. */
const inFours = (secret) => secret.match(/.{4}/g).join(' ')

const step = { '& + li': { mt: 2.5 }, '&::marker': { fontWeight: 700 } }

/** Put the app on the phone and the account into the app, and show that it works. */
function ScanStep({ setup, code, onCode }) {
  return (
    <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
      <Box component="li" sx={step}>
        <Typography>Put an authenticator app on your phone, if you have none yet. Google Authenticator, Microsoft Authenticator and 2FAS all work, and are free.</Typography>
      </Box>
      <Box component="li" sx={step}>
        <Typography sx={{ mb: 1.5 }}>In the app, add an account and scan this.</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
          <Box sx={{ lineHeight: 0, border: `1px solid ${tokens.line}`, borderRadius: 2, overflow: 'hidden' }}>
            <QrCode value={setup.address} size={176} label="QR code for your authenticator app" />
          </Box>
          <Box sx={{ flex: '1 1 180px', minWidth: 0 }}>
            <Link href={setup.address} sx={{ display: { xs: 'inline-block', md: 'none' }, mb: 1.5, fontWeight: 600 }}>Is the app on this phone? Open it</Link>
            <Typography variant="body2" color="textSecondary">Can’t scan it? Type this key into the app:</Typography>
            <Typography sx={{ fontFamily: fonts.mono, fontSize: '0.9rem', mt: 0.5 }}>{inFours(setup.secret)}</Typography>
          </Box>
        </Box>
      </Box>
      <Box component="li" sx={step}>
        <Typography sx={{ mb: 1.5 }}>Type the code the app now shows.</Typography>
        <CodeField value={code} onChange={onCode} autoFocus />
      </Box>
    </Box>
  )
}

/** Turning on two-step sign-in: your password, the app, and the recovery codes. Render it only while open. */
function TwoStepSetup({ onClose }) {
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const start = useStartTwoStep()
  const confirm = useConfirmTwoStep()
  const setup = start.data
  const codes = confirm.data?.codes
  const { error, isPending } = setup ? confirm : start

  const handleSubmit = (event) => {
    event.preventDefault()
    if (setup) confirm.mutate({ code })
    else start.mutate({ password })
  }

  if (codes) {
    return (
      <Dialog open maxWidth="sm" fullWidth>
        <DialogTitle>Two-step sign-in is on. Keep these codes</DialogTitle>
        <DialogContent><RecoveryCodes codes={codes} /></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="contained" onClick={onClose}>I have kept them</Button>
        </DialogActions>
      </Dialog>
    )
  }

  return (
    <Dialog open onClose={isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle>Turn on two-step sign-in</DialogTitle>
        <DialogContent>
          {setup ? (
            <ScanStep setup={setup} code={code} onCode={setCode} />
          ) : (
            <>
              <DialogContentText sx={{ mb: 2.5 }}>You need your phone for this. Other devices you are signed in on will be signed out.</DialogContentText>
              <TextField type="password" name="password" label="Your password" autoComplete="current-password" autoFocus required fullWidth value={password} onChange={(event) => setPassword(event.target.value)} sx={{ mt: 0.5 }} />
            </>
          )}
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error.message}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button type="submit" variant="contained" loading={isPending}>{setup ? 'Turn on' : 'Next'}</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default TwoStepSetup
