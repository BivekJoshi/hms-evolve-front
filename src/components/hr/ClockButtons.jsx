import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FreeBreakfastOutlined from '@mui/icons-material/FreeBreakfastOutlined'
import LoginOutlined from '@mui/icons-material/LoginOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import LeavingDialog from './LeavingDialog.jsx'
import { usePressBreak, usePressClock } from '../../hooks/useHr.js'

/**
 * "I'm here" for someone who is not; a break and "I'm leaving" for someone who is.
 * `clock` is what useMyClock() reads. `onDone` runs when a press was saved. `grow`
 * fills the width, and `autoFocus` is for the button that comes first.
 */
function ClockButtons({ clock, onDone, size = 'large', grow = false, autoFocus = false }) {
  const press = usePressClock()
  const rest = usePressBreak()
  const [leaving, setLeaving] = useState(false)
  const { hereSince, breakSince } = clock
  const error = press.error ?? rest.error
  const common = { size, sx: grow ? { flex: '1 1 auto' } : undefined }

  return (
    <>
      {error && !leaving && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {!hereSince && (
          <Button {...common} variant="contained" startIcon={<LoginOutlined />} loading={press.isPending} autoFocus={autoFocus} onClick={() => press.mutate({ isHere: true }, { onSuccess: onDone })}>
            I’m here
          </Button>
        )}
        {hereSince && (
          <>
            <Button {...common} variant={breakSince ? 'contained' : 'outlined'} startIcon={<FreeBreakfastOutlined />} loading={rest.isPending} autoFocus={autoFocus} onClick={() => rest.mutate({ onBreak: !breakSince }, { onSuccess: onDone })}>
              {breakSince ? 'End break' : 'Take a break'}
            </Button>
            <Button
              {...common}
              variant="outlined"
              color="inherit"
              startIcon={<LogoutOutlined />}
              onClick={() => {
                press.reset()
                setLeaving(true)
              }}
            >
              I’m leaving
            </Button>
          </>
        )}
      </Box>
      {leaving && (
        <LeavingDialog
          clock={clock}
          mutation={press}
          onClose={() => setLeaving(false)}
          onLeft={(response) => {
            setLeaving(false)
            onDone?.(response)
          }}
        />
      )}
    </>
  )
}

export default ClockButtons
