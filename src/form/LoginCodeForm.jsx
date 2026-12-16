import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import AuthPanel from '../components/common/AuthPanel.jsx'
import CodeField from './CodeField.jsx'
import { useLoginCode } from '../hooks/useAuth.js'

const KINDS = {
  app: { text: 'Open the authenticator app on your phone and type the code it shows for HMS Evolve.', hint: 'Six digits. New ones appear every 30 seconds.', other: 'I don’t have my phone' },
  recovery: { text: 'Type one of the ten codes you kept when you turned on two-step sign-in. If you lost those too, ask your admin.', hint: 'Each works once.', other: 'Use the app instead' },
}

/** The second step of signing in. `onStartAgain(message)` goes back to the password, with the reason if there is one. */
function LoginCodeForm({ ticket, onStartAgain }) {
  const [code, setCode] = useState('')
  const [kind, setKind] = useState('app')
  const login = useLoginCode()

  const handleSubmit = (event) => {
    event.preventDefault()
    login.mutate({ ticket, code }, { onError: (error) => error.code === 'SIGN_IN_AGAIN' && onStartAgain(error.message) })
  }

  const changeKind = () => {
    login.reset()
    setCode('')
    setKind(kind === 'app' ? 'recovery' : 'app')
  }

  return (
    <AuthPanel title="Enter your code" text={KINDS[kind].text}>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <CodeField key={kind} kind={kind} value={code} onChange={setCode} autoFocus helperText={KINDS[kind].hint} />
        {login.isError && <Alert severity="error">{login.error.message}</Alert>}
        <Button type="submit" variant="contained" size="large" fullWidth loading={login.isPending}>
          Sign in
        </Button>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1 }}>
          <Button onClick={changeKind}>{KINDS[kind].other}</Button>
          <Button color="inherit" onClick={() => onStartAgain(null)}>Back</Button>
        </Box>
      </Box>
    </AuthPanel>
  )
}

export default LoginCodeForm
