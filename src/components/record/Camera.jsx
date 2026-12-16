import { useEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined'
import { drawPicture, PHOTO } from '../../helper/shrinkPicture.js'

/** Why there is no picture, in words the person can do something with. */
function explain(error) {
  if (error.name === 'NotAllowedError') return 'The browser may not use the camera. Allow it beside the address, or choose a picture.'
  if (error.name === 'NotFoundError') return 'No camera found. Choose a picture instead.'
  return 'The camera does not start. Another program may be using it. Choose a picture instead.'
}

/** The computer's or phone's own camera, live. It is switched off when this closes. */
function Camera({ onTaken }) {
  const video = useRef(null)
  const [isReady, setIsReady] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    let stream
    let isClosed = false
    const stop = () => stream?.getTracks().forEach((track) => track.stop())
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false })
      .then((opened) => {
        stream = opened
        if (isClosed) stop()
        else video.current.srcObject = opened
      })
      .catch((error) => !isClosed && setProblem(explain(error)))
    return () => {
      isClosed = true
      stop()
    }
  }, [])

  const take = () => {
    const { videoWidth: width, videoHeight: height } = video.current
    drawPicture(video.current, { width, height, ...PHOTO }).then(onTaken, (error) => setProblem(error.message))
  }

  if (problem) return <Alert severity="warning">{problem}</Alert>
  return (
    <Box sx={{ display: 'grid', gap: 1.5, justifyItems: 'center' }}>
      <Box component="video" ref={video} autoPlay playsInline muted onLoadedMetadata={() => setIsReady(true)} aria-label="What the camera sees" sx={{ width: '100%', aspectRatio: '1', maxWidth: 320, objectFit: 'cover', borderRadius: '8px', bgcolor: '#14232B' }} />
      <Button variant="contained" startIcon={<PhotoCameraOutlined />} onClick={take} disabled={!isReady}>Take the photo</Button>
    </Box>
  )
}

export default Camera
