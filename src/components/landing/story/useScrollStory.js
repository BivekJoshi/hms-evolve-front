import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NAV_HEIGHT } from '../../../constants/navigation.js'
import { POSES } from './bedModel.js'

gsap.registerPlugin(ScrollTrigger)

/** From here the words stand beside the bed; below it, above it. The same as the theme's `md`. */
const WIDE = '(min-width: 900px)'

/**
 * Ties the story to the scroll: `rig.current` goes through the five poses, and the words
 * of each (`[data-beat]` inside `story`) come and go with it. A beat is a fifth of the
 * way; the bed rests at each, so that there is time to read.
 */
export function useScrollStory(story, rig) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia(story)

    const tell = (layout) => {
      const [first, ...rest] = POSES[layout]
      rig.current = { ...first, layout }
      const words = gsap.utils.toArray('[data-beat]')

      const timeline = gsap.timeline({
        scrollTrigger: { trigger: story.current, start: `top top+=${NAV_HEIGHT}`, end: 'bottom bottom', scrub: 0.6 },
      })

      rest.forEach(({ labels, ...pose }, i) => {
        timeline.to(rig.current, { ...pose, duration: 1, ease: 'power2.inOut' }, i)
        if (labels) timeline.to(rig.current, { labels, duration: 0.2, ease: 'none' }, i + 0.8).to(rig.current, { labels: 0, duration: 0.15, ease: 'none' }, i + 1.15)
      })

      words.forEach((element, beat) => {
        // A button out of sight must not be reached with the Tab key. Plain words stay there for screen readers.
        const seen = element.querySelector('a') ? 'autoAlpha' : 'opacity'
        if (beat > 0) timeline.fromTo(element, { [seen]: 0, y: 48 }, { [seen]: 1, y: 0, duration: 0.28, ease: 'power2.out' }, beat - 0.4)
        if (beat < words.length - 1) timeline.to(element, { [seen]: 0, y: -48, duration: 0.25, ease: 'power1.in' }, beat + 0.15)
      })
    }

    media.add(WIDE, () => tell('wide'))
    media.add(`not all and ${WIDE}`, () => tell('tall'))
    return () => media.revert()
  }, [story, rig])
}
