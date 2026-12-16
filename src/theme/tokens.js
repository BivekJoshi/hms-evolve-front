// Palette drawn from a hospital ward: charting ink, ward green, cleaning amber.
export const tokens = {
  linen: '#F4F6F4',
  surface: '#FFFFFF',
  /** A step off white: table headings, quiet wells. */
  wash: '#F8FAF8',
  ink: '#14232B',
  slate: '#56656B',
  line: '#DCE2DE',
  /** Between rows, where `line` would be too loud. */
  lineSoft: '#E9EDEA',
  /** Around things that can be clicked or typed in. */
  lineStrong: '#BCC7C1',
  ward: '#0B5D4B',
  wardDeep: '#084A3B',
  wardTint: '#E4F0EA',
  amber: '#D9930D',
  amberInk: '#7A5206',
  amberTint: '#FCF2DC',
  brick: '#B3261E',
  brickTint: '#FBEAE8',
  /** Ward green, light enough to fill a chart. */
  chart: '#0F8A68',
  lake: '#1C5B88',
  lakeTint: '#E6F0F7',
}

/**
 * Status colours, by MUI's names for them: a tint to sit on, text dark enough to
 * read on it (4.5:1 or better), and the solid for the mark beside the text.
 */
export const tones = {
  default: { tint: '#EDF0EE', ink: tokens.slate, solid: '#8A979C' },
  success: { tint: tokens.wardTint, ink: tokens.ward, solid: tokens.ward },
  warning: { tint: tokens.amberTint, ink: tokens.amberInk, solid: tokens.amber },
  error: { tint: tokens.brickTint, ink: tokens.brick, solid: tokens.brick },
  info: { tint: tokens.lakeTint, ink: tokens.lake, solid: tokens.lake },
}

export const fonts = {
  display: '"Bricolage Grotesque Variable", "Arial Narrow", sans-serif',
  body: '"Instrument Sans Variable", system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
}
