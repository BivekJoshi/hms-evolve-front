import { useState } from 'react'
import useMediaQuery from '@mui/material/useMediaQuery'
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import BookDemo from '../components/landing/BookDemo.jsx'
import LiveBoard from '../components/landing/LiveBoard.jsx'
import Modules from '../components/landing/Modules.jsx'
import PatientJourney from '../components/landing/PatientJourney.jsx'
import { canPlay } from '../components/landing/story/canPlay.js'
import ScrollStory from '../components/landing/story/ScrollStory.jsx'
import StillStory from '../components/landing/story/StillStory.jsx'

function LandingPage() {
  const [isAble, setIsAble] = useState(canPlay)
  // Nothing moves for who asked for that. A phone on its side is too low for the words and the
  // bed; upright, only its keyboard makes it so low, and then the page must stay as it is.
  const isStill = useMediaQuery('(prefers-reduced-motion: reduce), (max-height: 499px) and (min-width: 560px)', { noSsr: true })

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        {isAble && !isStill ? <ScrollStory onFail={() => setIsAble(false)} /> : <StillStory />}
        <LiveBoard />
        <Modules />
        <PatientJourney />
        <BookDemo />
      </MotionConfig>
    </LazyMotion>
  )
}

export default LandingPage
