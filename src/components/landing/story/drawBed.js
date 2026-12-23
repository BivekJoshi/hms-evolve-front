import { MIDDLE, PARTS } from './bedModel.js'

// The bed of bedModel.js, drawn flat without three.js: every shape has straight sides, so
// the sides that face the viewer, painted from the farthest to the nearest, are the picture.

const add = (a, b) => a.map((v, i) => v + b[i])
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
const turnX = ([x, y, z], a) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]
const turnY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]
const turnZ = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]
const turned = (point, [x, y, z] = [0, 0, 0]) => turnX(turnY(turnZ(point, z), y), x) // as three.js turns

/** A shape as a drum with flat sides: each side as its corners and the way it faces. */
function sidesOf({ kind, size, sides = 10 }) {
  const isBox = kind === 'box'
  const [width, height, depth] = isBox ? size : [size[0], size[1], size[0]]
  const count = isBox ? 4 : sides
  const ring = Array.from({ length: count }, (_, i) => {
    const angle = ((i + 0.5) / count) * Math.PI * 2
    return isBox ? [(Math.sign(Math.cos(angle)) * width) / 2, (Math.sign(Math.sin(angle)) * depth) / 2] : [Math.cos(angle) * width, Math.sin(angle) * depth]
  })
  const top = ring.map(([x, z]) => [x, height / 2, z])
  const bottom = ring.map(([x, z]) => [x, -height / 2, z])
  const around = ring.map(([x, z], i) => {
    const next = (i + 1) % count
    const out = [x + ring[next][0], 0, z + ring[next][1]]
    const length = Math.hypot(...out)
    return { corners: [top[i], top[next], bottom[next], bottom[i]], faces: out.map((v) => v / length) }
  })
  return [{ corners: top, faces: [0, 1, 0] }, { corners: bottom, faces: [0, -1, 0] }, ...around]
}

const LIGHT = [-0.42, 0.78, 0.46]

/** The colour of a side by how much of the light from the upper left it catches. */
function shaded(hex, faces) {
  const strength = 0.5 + 0.56 * Math.max(0, dot(faces, LIGHT))
  return `rgb(${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * strength))).join(' ')})`
}

const round = (number) => Math.round(number * 10) / 10
const PER_METRE = 200

/**
 * The bed seen from `yaw` and `pitch`, whole or `isApart`, as on a wide or a tall screen:
 * `{ box, sides, labels }`, the labels in hundredths of the picture.
 */
export function drawBed({ yaw, pitch, isApart = false, layout = 'wide' }) {
  const seen = (point) => turnX(turnY(point, yaw), pitch)
  const sides = []
  const anchors = []

  PARTS.forEach(({ at = [0, 0, 0], turn, shapes, apart, label, module, lies = 0, isSheet }) => {
    const place = add(add(at, isApart ? apart.by[layout] : [0, 0, 0]), MIDDLE.map((v) => -v))
    const stand = (isApart && apart.turn) || turn
    const grow = (isApart && apart.grow) || 1
    const toView = (point) => seen(add(turned(point.map((v) => v * grow), stand), place))
    if (module) anchors.push({ module, point: toView(label) })

    const sheetDepth = isSheet && toView([0, 0, 0])[2]

    shapes.forEach((shape, layer) => {
      sidesOf(shape).forEach(({ corners, faces }) => {
        const facing = seen(turned(turned(faces, shape.turn), stand))
        if (facing[2] <= 0.001) return
        const points = corners.map((corner) => toView(add(turned(corner, shape.turn), shape.at)))
        sides.push({
          points,
          depth: lies + (isSheet ? sheetDepth + layer / 1000 : points.reduce((sum, point) => sum + point[2], 0) / points.length),
          fill: shape.finish === 'glow' ? shape.color : shaded(shape.color, facing),
          opacity: shape.finish === 'glass' ? 0.35 : undefined,
        })
      })
    })
  })

  const all = sides.flatMap(({ points }) => points)
  const [left, right] = [Math.min(...all.map(([x]) => x)), Math.max(...all.map(([x]) => x))]
  const [low, high] = [Math.min(...all.map(([, y]) => y)), Math.max(...all.map(([, y]) => y))]
  const flat = ([x, y]) => [round((x - left) * PER_METRE), round((high - y) * PER_METRE)]

  return {
    width: round((right - left) * PER_METRE),
    height: round((high - low) * PER_METRE),
    sides: sides
      .sort((a, b) => a.depth - b.depth)
      .map(({ points, fill, opacity }) => ({ d: `M${points.map((point) => flat(point).join(' ')).join('L')}Z`, fill, opacity })),
    labels: anchors.map(({ module, point }) => ({ module, left: ((point[0] - left) / (right - left)) * 100, top: ((high - point[1]) / (high - low)) * 100 })),
  }
}
