import { COLOR_NAMES, variableOf } from './palette.js'

/**
 * The colours by name, as the CSS variables that palette.js fills for a light or a dark
 * screen. They are no hex values: nothing can be added to them or worked out from them.
 *
 * linen        the page
 * surface      cards and bars on it
 * wash         a step off the surface: table headings, quiet wells
 * ink, slate   words, and quieter words
 * line, lineSoft, lineStrong   between things, between rows, around what can be clicked
 * night        a panel that stays dark in both themes, with white words
 * plate        under a logo: white on a dark screen, where dark letters would drown
 * ward, wardDeep, wardTint     the hospital's own colour; `onWard` is for words on it
 * panel        the hospital's colour for large areas; words on it are `onPanel`
 * accent, accentTint, onAccent the hospital's second colour, for its web page
 * chart        the hospital's colour, light enough to fill a chart
 * good, amber, brick, lake     fine, look out, wrong, and plain news: never the hospital's colours
 */
export const tokens = Object.fromEntries(COLOR_NAMES.map((name) => [name, `var(${variableOf(name)})`]))

/**
 * Status colours, by MUI's names for them: a tint to sit on, text dark enough to
 * read on it (4.5:1 or better), and the solid for the mark beside the text.
 */
export const tones = {
  default: { tint: tokens.mist, ink: tokens.slate, solid: tokens.fog },
  success: { tint: tokens.goodTint, ink: tokens.good, solid: tokens.good },
  warning: { tint: tokens.amberTint, ink: tokens.amberInk, solid: tokens.amber },
  error: { tint: tokens.brickTint, ink: tokens.brick, solid: tokens.brick },
  info: { tint: tokens.lakeTint, ink: tokens.lake, solid: tokens.lake },
}

export const fonts = {
  display: '"Bricolage Grotesque Variable", "Arial Narrow", sans-serif',
  body: '"Instrument Sans Variable", system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
}
