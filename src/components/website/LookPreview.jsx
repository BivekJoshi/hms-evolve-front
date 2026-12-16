import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import ComputerOutlined from '@mui/icons-material/ComputerOutlined'
import PhoneIphoneOutlined from '@mui/icons-material/PhoneIphoneOutlined'
import Panel from '../common/Panel.jsx'
import { ROUTES } from '../../constants/routes.js'
import { LOOK_MESSAGE } from '../../constants/website.js'
import { tokens } from '../../theme/tokens.js'

const WIDTHS = { computer: 1280, phone: 390 }

/**
 * The real page, small, in a look that is not saved yet. The page in the frame says when
 * it is ready, and is then told of every change (pages/hospital/WebsitePreviewPage.jsx).
 */
function LookPreview({ look }) {
  const frame = useRef(null)
  const room = useRef(null)
  const [device, setDevice] = useState('computer')
  const [space, setSpace] = useState({ width: 0, height: 0 })
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const onMessage = ({ origin, source, data }) => {
      if (origin === window.location.origin && source === frame.current?.contentWindow && data?.type === LOOK_MESSAGE) setIsReady(true)
    }
    const watcher = new ResizeObserver(([entry]) => setSpace(entry.contentRect))
    window.addEventListener('message', onMessage)
    watcher.observe(room.current)
    return () => {
      window.removeEventListener('message', onMessage)
      watcher.disconnect()
    }
  }, [])

  useEffect(() => {
    if (isReady) frame.current.contentWindow.postMessage({ type: LOOK_MESSAGE, look }, window.location.origin)
  }, [isReady, look])

  const width = WIDTHS[device]
  const scale = Math.min(1, space.width / width)

  return (
    <Panel
      title="Your page in this look"
      note="Nothing changes for visitors until you save."
      action={
        <ToggleButtonGroup exclusive size="small" value={device} onChange={(event, next) => next && setDevice(next)} aria-label="Seen on">
          <ToggleButton value="computer" aria-label="On a computer"><ComputerOutlined fontSize="small" /></ToggleButton>
          <ToggleButton value="phone" aria-label="On a phone"><PhoneIphoneOutlined fontSize="small" /></ToggleButton>
        </ToggleButtonGroup>
      }
    >
      <Box ref={room} sx={{ height: 'clamp(360px, calc(100vh - 250px), 800px)', overflow: 'hidden', borderRadius: 2, border: `1px solid ${tokens.line}`, bgcolor: tokens.mist }}>
        <Box component="iframe" ref={frame} title="Preview of your web page" src={ROUTES.WEBSITE_PREVIEW} sx={{ display: 'block', width, height: space.height / (scale || 1), mx: 'auto', border: 0, transform: `scale(${scale})`, transformOrigin: '0 0' }} />
      </Box>
    </Panel>
  )
}

export default LookPreview
