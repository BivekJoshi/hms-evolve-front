import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { addressOf } from '../../config/env.js'
import { ROUTES } from '../../constants/routes.js'

/** An address in front of ours that belongs to nobody, or no longer: mistyped, or changed by the hospital. */
function NoHospital() {
  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', textAlign: 'center', p: 3 }}>
      <Typography variant="h1" sx={{ mb: 1 }}>There is no hospital at this address</Typography>
      <Typography color="textSecondary" sx={{ mb: 3, maxWidth: 460 }}>
        Check the spelling of {window.location.host}. If your hospital has changed its address, sign in on our main page and we take you there.
      </Typography>
      <Button variant="contained" size="large" href={`${addressOf(null)}${ROUTES.LOGIN}`}>Sign in on our main page</Button>
    </Box>
  )
}

export default NoHospital
