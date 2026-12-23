/** What browsers call it when the processor draws in place of a graphics card. Not all of them own up when asked for a fast one. */
const BY_PROCESSOR = /swiftshader|llvmpipe|softpipe|software|basic render/i

/**
 * Whether this computer can draw the bed in 3D without effort. Where only the processor
 * would draw it (no graphics card, or an old one), or the person is saving data, the page
 * shows the drawing instead, and never loads three.js.
 */
export function canPlay() {
  if (navigator.connection?.saveData) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const names = gl.getExtension('WEBGL_debug_renderer_info')
    const drawnBy = gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !BY_PROCESSOR.test(drawnBy)
  } catch {
    return false
  }
}
