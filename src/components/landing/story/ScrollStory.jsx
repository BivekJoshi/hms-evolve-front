import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useInView } from 'motion/react'
import { MODULES, STORY } from '../../../constants/landing.js'
import { NAV_HEIGHT } from '../../../constants/navigation.js'
import HeroText from '../HeroText.jsx'
import BedDrawing from './BedDrawing.jsx'
import { POSES } from './bedModel.js'
import PartName from './PartName.jsx'
import { useScrollStory } from './useScrollStory.js'

const BedScene = lazy(() => import('./BedScene.jsx'))

/** The 3D may fail to load, or to start: then the page goes on with the drawing. */
class SceneBoundary extends Component {
  state = { hasFailed: false }
  static getDerivedStateFromError = () => ({ hasFailed: true })
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.hasFailed ? null : this.props.children
  }
}

/** True once the page itself stands and the browser has a free moment. */
function useFreeMoment() {
  const [isFree, setIsFree] = useState(false)
  useEffect(() => {
    if (!window.requestIdleCallback) {
      const timer = setTimeout(() => setIsFree(true), 300)
      return () => clearTimeout(timer)
    }
    const request = requestIdleCallback(() => setIsFree(true), { timeout: 1500 })
    return () => cancelIdleCallback(request)
  }, [])
  return isFree
}

const beat = { position: 'absolute', inset: 0, display: 'flex', maxWidth: 'lg', mx: 'auto', px: { xs: 2, sm: 3 }, pointerEvents: 'none', '& a': { pointerEvents: 'auto' } }
const side = { ...beat, alignItems: { xs: 'flex-start', md: 'center' }, pt: { xs: 'clamp(24px, 7svh - 20px, 72px)', md: 0 }, pb: { md: 6 } }

function Words({ title, text, sx, textSx }) {
  return (
    <Box sx={{ maxWidth: 470, ...sx }}>
      <Typography variant="h2">{title}</Typography>
      <Typography variant="body1" color="textSecondary" sx={{ mt: { xs: 1.5, md: 2.5 }, ...textSx }}>
        {text}
      </Typography>
    </Box>
  )
}

/**
 * The top of the landing page: a stage that stands still while the page is scrolled, with
 * the bed on it. First whole, then from its side, then in parts, whole again, and last in
 * the middle with the button. Until the 3D has loaded, the drawing stands in its place.
 */
function ScrollStory({ onFail }) {
  const story = useRef(null)
  const names = useRef({})
  const rig = useRef({ ...POSES.wide[0], layout: 'wide' })
  const [isReady, setIsReady] = useState(false)
  const isFree = useFreeMoment()
  const isShown = useInView(story)
  useScrollStory(story, rig)

  return (
    <Box ref={story} id="top" component="section" aria-label="Introduction" sx={{ height: '460svh' }}>
      <Box
        sx={{
          position: 'sticky',
          top: NAV_HEIGHT,
          height: `calc(100svh - ${NAV_HEIGHT}px)`,
          overflow: 'hidden',
          // The lamp behind the bed, and the floor it lights.
          background: 'radial-gradient(60% 55% at 50% 62%, rgb(242 166 90 / 0.085), transparent 70%)',
        }}
      >
        {isFree && (
          <SceneBoundary onFail={onFail}>
            <Suspense fallback={null}>
              <Box sx={{ position: 'absolute', inset: 0, opacity: isReady ? 1 : 0, transition: 'opacity 700ms ease' }}>
                <BedScene rig={rig} labels={names} isShown={isShown} onReady={() => setIsReady(true)} />
              </Box>
            </Suspense>
          </SceneBoundary>
        )}

        <Box data-beat sx={side}>
          <BedDrawing
            sx={{
              position: 'absolute',
              height: { xs: '36%', md: '70%' },
              left: { xs: '50%', md: '71.5%' },
              top: { xs: '79%', md: '52%' },
              transform: 'translate(-50%, -50%)',
              opacity: isReady ? 0 : 1,
              transition: 'opacity 500ms ease 200ms',
            }}
          />
          <HeroText />
        </Box>

        <Box data-beat sx={{ ...side, justifyContent: { md: 'flex-end' } }}>
          <Words {...STORY.side} />
        </Box>

        <Box data-beat sx={{ ...beat, justifyContent: 'center', textAlign: { md: 'center' }, pt: { xs: 3, md: 4 } }}>
          <Words {...STORY.apart} sx={{ maxWidth: 1100, width: '100%' }} textSx={{ mt: { xs: 1, md: 1.5 } }} />
        </Box>

        <Box data-beat sx={side}>
          <Words {...STORY.whole} />
        </Box>

        <Box data-beat sx={{ ...beat, flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', textAlign: 'center', pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 7 } }}>
          <Typography variant="h2">See it with your own wards.</Typography>
          <Button variant="contained" size="large" href="#book-demo">
            Book a demo
          </Button>
        </Box>

        <Box component="ul" aria-label="Who looks after which part" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {MODULES.map((module) => (
            <PartName key={module.id} module={module} ref={(element) => { names.current[module.id] = element }} style={{ opacity: 0 }} />
          ))}
        </Box>
      </Box>
    </Box>
  )
}

export default ScrollStory
