import { variableOf } from './palette.js'
import { tokens } from './tokens.js'

/**
 * A dark ground and everything on it in white: words, lines, links and buttons are the
 * same components as elsewhere, and read other colours here. Paper stays white.
 */
const whiteOn = (ground) => {
  const colors = {
    ink: '#FFFFFF',
    slate: 'rgba(255, 255, 255, 0.9)',
    ward: '#FFFFFF',
    wardDeep: 'rgba(255, 255, 255, 0.88)',
    wardTint: 'rgba(255, 255, 255, 0.16)',
    onWard: ground,
    line: 'rgba(255, 255, 255, 0.22)',
    lineSoft: 'rgba(255, 255, 255, 0.16)',
    lineStrong: 'rgba(255, 255, 255, 0.5)',
    surface: 'rgba(255, 255, 255, 0.1)',
    wash: 'rgba(255, 255, 255, 0.18)',
    mist: 'rgba(255, 255, 255, 0.16)',
    plate: '#FFFFFF',
  }
  return { '@media screen': { bgcolor: ground, color: '#FFFFFF', ...Object.fromEntries(Object.entries(colors).map(([name, value]) => [variableOf(name), value])) } }
}

export const onPanel = whiteOn(tokens.panel)
export const onNight = whiteOn(tokens.night)
