/**
 * The colours of the app, for a light and a dark screen, and how a hospital's own two
 * colours are worked into them. They reach the page as CSS variables (`--hms-ink`), so
 * that one change of theme recolours everything at once: tokens.js names them.
 */

/** A hospital that chose nothing, and our own pages: ward green and cleaning amber. */
export const OUR_COLORS = { color: '#0B5D4B', accent: '#D9930D' }

const LIGHT = {
  linen: '#F4F6F4',
  surface: '#FFFFFF',
  wash: '#F8FAF8',
  ink: '#14232B',
  slate: '#56656B',
  line: '#DCE2DE',
  lineSoft: '#E9EDEA',
  lineStrong: '#BCC7C1',
  night: '#14232B',
  plate: 'transparent',
  mist: '#EDF0EE',
  fog: '#8A979C',
  good: '#0B5D4B',
  goodTint: '#E4F0EA',
  onGood: '#FFFFFF',
  amber: '#D9930D',
  onAmber: '#14232B',
  amberInk: '#7A5206',
  amberTint: '#FCF2DC',
  brick: '#B3261E',
  brickTint: '#FBEAE8',
  onBrick: '#FFFFFF',
  lake: '#1C5B88',
  lakeTint: '#E6F0F7',
  onLake: '#FFFFFF',
}

// The same ward at night: the ink becomes the room, and the marks are lit.
const DARK = {
  linen: '#0F191F',
  surface: '#17242B',
  wash: '#1C2B33',
  ink: '#E7EEEB',
  slate: '#A2B2B5',
  line: '#2B3C45',
  lineSoft: '#23333B',
  lineStrong: '#4A5E67',
  night: '#0A1216',
  plate: '#FFFFFF',
  mist: '#25353D',
  fog: '#7F9196',
  good: '#63C7A6',
  goodTint: '#17372F',
  onGood: '#06251C',
  amber: '#E9AE3C',
  onAmber: '#14232B',
  amberInk: '#F3CD84',
  amberTint: '#38301A',
  brick: '#F2938A',
  brickTint: '#40211F',
  onBrick: '#2C0906',
  lake: '#86BFE6',
  lakeTint: '#193344',
  onLake: '#06202F',
}

// Our own front page, whatever look the rest has: a dark, quiet studio with one warm lamp.
const STUDIO = {
  ...DARK,
  linen: '#0B0C10',
  surface: '#14161C',
  wash: '#1A1D24',
  ink: '#F3F0EB',
  slate: '#A4A7B0',
  line: '#24272F',
  lineSoft: '#1C1F26',
  lineStrong: '#454954',
  night: '#0B0C10',
  mist: '#1E2129',
  fog: '#7C808B',
  amber: '#F2A65A',
  onAmber: '#1D1206',
  amberInk: '#F7C492',
  amberTint: '#2A2018',
}
const STUDIO_COLOR = '#F2A65A'

// Colours by how light they look to the eye (OKLCH: lightness, strength, hue), so that the
// same step works for a yellow and for a blue. The numbers are Björn Ottosson's, as in CSS.

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
const toRgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)

function toLch(hex) {
  const [r, g, b] = toRgb(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const z = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, z), h: Math.atan2(z, a) }
}

function rgbOf({ l, c, h }) {
  const a = c * Math.cos(h)
  const z = c * Math.sin(h)
  const x = (l + 0.3963377774 * a + 0.2158037573 * z) ** 3
  const y = (l - 0.1055613458 * a - 0.0638541728 * z) ** 3
  const w = (l - 0.0894841775 * a - 1.291485548 * z) ** 3
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * w, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * w, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * w].map(toGamma)
}

/** A strength the screen can't show is made weaker, which keeps the hue. */
function toHex({ l, c, h }) {
  let rgb = rgbOf({ l, c, h })
  for (let weaker = c; weaker > 0 && rgb.some((v) => v < -0.001 || v > 1.001); weaker -= 0.004) rgb = rgbOf({ l, c: weaker, h })
  return `#${rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** How well two colours can be told apart, from 1 to 21. Words need 4.5. */
export function contrast(one, other) {
  const [dark, light] = [luminance(one), luminance(other)].sort((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

/** The colour itself where words in it can be read on `ground`; else the nearest shade of it that can. */
function readableOn(hex, ground) {
  const step = luminance(ground) > 0.4 ? -0.01 : 0.01
  const shade = toLch(hex)
  let found = hex
  for (let i = 0; i < 100 && contrast(found, ground) < 4.5; i++) {
    shade.l = Math.min(1, Math.max(0, shade.l + step))
    found = toHex(shade)
  }
  return found
}

const shadeOf = (hex, l, strength = 1) => {
  const { c, h } = toLch(hex)
  return toHex({ l, c: c * strength, h })
}

/** White, or a very dark shade of the colour: whichever is easier to read on it. */
const writtenOn = (hex) => {
  const dark = toHex({ l: 0.22, c: Math.min(toLch(hex).c, 0.05), h: toLch(hex).h })
  return contrast('#FFFFFF', hex) >= contrast(dark, hex) ? '#FFFFFF' : dark
}

/** A hospital's main colour as it is used: one that is too pale for words becomes darker. */
export const usedColor = (color) => readableOn(color, LIGHT.mist)

/** What follows from a hospital's two colours. `ward` is its main one, for buttons, links and marks. */
function brand(color, accent, isDark) {
  if (isDark) {
    const ward = readableOn(color, DARK.mist)
    const { l } = toLch(ward)
    return {
      ward,
      wardDeep: shadeOf(ward, Math.min(0.94, l + 0.07), 0.9),
      wardTint: shadeOf(color, 0.305, 0.5),
      onWard: writtenOn(ward),
      chart: shadeOf(ward, Math.min(0.72, l), 0.95),
      panel: shadeOf(color, 0.3, 0.75),
      onPanel: '#FFFFFF',
      accent: readableOn(accent, DARK.mist),
      accentTint: shadeOf(accent, 0.32, 0.45),
      onAccent: writtenOn(readableOn(accent, DARK.mist)),
    }
  }
  const ward = usedColor(color)
  const { l } = toLch(ward)
  return {
    ward,
    wardDeep: shadeOf(ward, l * 0.83),
    wardTint: shadeOf(ward, 0.945, 0.24),
    onWard: writtenOn(ward),
    chart: shadeOf(ward, Math.max(0.55, l), 1.15),
    panel: ward,
    onPanel: '#FFFFFF',
    accent,
    accentTint: shadeOf(accent, 0.955, 0.3),
    onAccent: writtenOn(accent),
  }
}

/** Every colour by its name, for a light or a dark screen. */
export function colorsOf({ color, accent } = {}, isDark = false) {
  return { ...(isDark ? DARK : LIGHT), ...brand(color ?? OUR_COLORS.color, accent ?? OUR_COLORS.accent, isDark) }
}

export const COLOR_NAMES = Object.keys(colorsOf())
export const variableOf = (name) => `--hms-${name}`

const asVariables = (colors) => Object.fromEntries(Object.entries(colors).map(([name, value]) => [variableOf(name), value]))

/**
 * The styles that put a look on an element and everything in it: `{ color, accent }` as
 * the hospital chose them, and whether it is dark. On paper it is always the light one.
 */
export const lookStyles = (colors, isDark) => ({
  colorScheme: isDark ? 'dark' : 'light',
  ...asVariables(colorsOf(colors)),
  ...(isDark && { '@media screen': asVariables(colorsOf(colors, true)) }),
})

/** The same for our front page. Its one colour is the lamp's, and words on it are dark. */
export const studioStyles = {
  colorScheme: 'dark',
  ...asVariables(colorsOf()),
  '@media screen': asVariables({ ...brand(STUDIO_COLOR, STUDIO_COLOR, true), ...STUDIO }),
}
