import { useEffect, useEffectEvent, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

/**
 * Reads one QR code from the camera and hands back what it says. The camera is let
 * go as soon as a code is read or the window closes. Only for browsers that have
 * BarcodeDetector.
 */
function TicketCamera({ onCode, onClose }) {
  const video = useRef(null)
  const [isBlocked, setIsBlocked] = useState(false)
  const found = useEffectEvent(onCode)

  useEffect(() => {
    let stream = null
    let frame = 0
    let isOver = false
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] })

    const read = async () => {
      if (isOver) return
      const codes = await detector.detect(video.current).catch(() => []) // a blurred frame: try the next
      if (isOver) return
      if (codes[0]?.rawValue) found(codes[0].rawValue)
      else frame = requestAnimationFrame(read)
    }
    const start = async () => {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (isOver) return stop()
      video.current.srcObject = stream
      await video.current.play()
      read()
    }
    const stop = () => stream?.getTracks().forEach((track) => track.stop())

    start().catch(() => !isOver && setIsBlocked(true))
    return () => {
      isOver = true
      cancelAnimationFrame(frame)
      stop()
    }
  }, [])

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Scan the ticket</DialogTitle>
      <DialogContent>
        {isBlocked ? (
          <Alert severity="error">The camera could not be opened. Allow this page to use it, or type the code instead.</Alert>
        ) : (
          <>
            <Typography color="textSecondary" sx={{ mb: 1.5 }}>Hold the QR code of the ticket in front of the camera.</Typography>
            <Box component="video" ref={video} muted playsInline sx={{ display: 'block', width: '100%', aspectRatio: '1', objectFit: 'cover', bgcolor: '#000000', borderRadius: 3 }} />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}

export default TicketCamera
