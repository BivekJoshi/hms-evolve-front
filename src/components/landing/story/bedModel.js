/**
 * The hospital bed of the landing page, as plain shapes: BedScene.jsx builds it in 3D, and
 * drawBed.js draws the same one flat. In metres: x along the bed (its head at -x), y up,
 * z towards the viewer. Nothing here needs three.js, so the drawing is there before it.
 */

const PAINT = {
  porcelain: '#D6D3CD',
  linen: '#F1ECE4',
  graphite: '#343842',
  coal: '#1B1E25',
  steel: '#9AA0AC',
  amber: '#F2A65A',
  brick: '#B9583F',
  film: '#B4C2D6',
  print: '#8B8F99',
}

// `finish` is matte unless said otherwise: metal, glass (seen through) or glow (its own light).
const box = (size, at, color, more) => ({ kind: 'box', size, at, color: PAINT[color], ...more })
const tube = (radius, height, at, color, more) => ({ kind: 'tube', size: [radius, height], at, color: PAINT[color], ...more })

/** A bent pipe or wire: one straight tube from each point to the next. */
const pipe = (points, radius, color, more) =>
  points.slice(1).map((end, i) => {
    const start = points[i]
    const way = end.map((v, axis) => v - start[axis])
    const length = Math.hypot(...way)
    const [x, y, z] = way.map((v) => v / length)
    return tube(radius, length + radius, start.map((v, axis) => v + way[axis] / 2), color, { turn: [Math.atan2(z, y), 0, Math.asin(-x)], sides: 6, ...more })
  })

/** A number in bars, as on the display above a counter. */
const BARS = { 2: 'abged', 4: 'fgbc' }
const digit = (number, x, y, size) => {
  const places = { a: [0, 1], g: [0, 0], d: [0, -1], f: [-1, 0.5], b: [1, 0.5], e: [-1, -0.5], c: [1, -0.5] }
  return [...BARS[number]].map((bar) => {
    const [across, up] = places[bar]
    const isFlat = across === 0
    return box(isFlat ? [size, size * 0.24, 0.004] : [size * 0.24, size, 0.004], [x + (across * size) / 2, y + up * size, 0.005], 'coal')
  })
}

const BACK = -0.5 // how far the back of the bed is raised, in radians
const raised = { turn: [0, 0, BACK] }

const rail = (z) => [
  ...pipe([[-0.5, 0.5, z], [-0.5, 0.82, z], [-0.43, 0.89, z], [0.25, 0.89, z], [0.32, 0.82, z], [0.32, 0.5, z]], 0.017, 'steel', { finish: 'metal' }),
  ...[-0.3, -0.09, 0.12].map((x) => tube(0.011, 0.36, [x, 0.71, z], 'steel', { finish: 'metal', sides: 6 })),
  box([0.86, 0.04, 0.03], [-0.09, 0.56, z], 'graphite'),
]

const ribs = [0, 1, 2, 3, 4].flatMap((i) => {
  const y = 0.1 - i * 0.048
  const reach = 0.075 + i * 0.012
  return [-1, 1].flatMap((side) => [
    box([reach, 0.011, 0.004], [side * (0.014 + reach / 2), y + 0.004, 0.026], 'film', { turn: [0, 0, side * 0.24], finish: 'glow' }),
    box([0.011, 0.042, 0.004], [side * (0.016 + reach), y - 0.01 + i * 0.001, 0.026], 'film', { turn: [0, 0, side * 0.3], finish: 'glow' }),
  ])
})

/**
 * The parts that come apart. `at` is where a part sits, and its shapes are measured from
 * there. `apart` is where it goes: `by` how far, on a wide screen and on a tall one,
 * `turn` how it then stands, `grow` how much larger it gets. `label` is the point its
 * name hangs from, and `module` the department that looks after it (constants/landing.js).
 * `lies` is for the flat drawing alone: the part lies on something large, and is painted
 * that much nearer; `isSheet`: its shapes are layers, the first at the back.
 */
export const PARTS = [
  {
    id: 'base',
    module: 'beds',
    label: [0, 0, 0.3],
    shapes: [
      box([1.5, 0.07, 0.42], [0, 0.17, 0], 'graphite'),
      ...[-0.72, 0.72].flatMap((x) => [
        box([0.09, 0.06, 0.82], [x, 0.16, 0], 'graphite'),
        ...[-0.36, 0.36].flatMap((z) => [
          tube(0.07, 0.045, [x, 0.07, z], 'coal', { turn: [Math.PI / 2, 0, 0], sides: 12 }),
          tube(0.032, 0.055, [x, 0.07, z], 'steel', { turn: [Math.PI / 2, 0, 0], sides: 8, finish: 'metal' }),
        ]),
      ]),
      ...[-0.45, 0.45].map((x) => box([0.15, 0.16, 0.2], [x, 0.27, 0], 'steel', { finish: 'metal' })),
    ],
    apart: { by: { wide: [0, -0.72, 0], tall: [0, -0.72, 0] } },
  },
  {
    id: 'deck',
    shapes: [
      box([2.02, 0.06, 0.86], [0, 0.43, 0], 'graphite'),
      box([0.8, 0.04, 0.84], [-0.63, 0.645, 0], 'porcelain', raised),
      box([1.24, 0.04, 0.84], [0.37, 0.475, 0], 'porcelain'),
      box([0.05, 0.02, 0.012], [0.86, 0.43, 0.435], 'amber', { finish: 'glow' }),
    ],
    apart: { by: { wide: [0, -0.4, 0], tall: [0, -0.4, 0] } },
  },
  {
    id: 'mattress',
    shapes: [box([0.82, 0.13, 0.82], [-0.585, 0.745, 0], 'linen', { ...raised, round: 0.035 }), box([1.24, 0.13, 0.82], [0.37, 0.56, 0], 'linen', { round: 0.035 })],
    apart: { by: { wide: [0, -0.02, 0], tall: [0, -0.02, 0] } },
  },
  {
    id: 'pillow',
    shapes: [box([0.36, 0.12, 0.6], [-0.69, 0.915, 0], 'porcelain', { ...raised, round: 0.05 })],
    apart: { by: { wide: [-0.12, 0.38, 0], tall: [0.2, 0.34, 0] } },
  },
  {
    id: 'blanket',
    shapes: [
      box([0.92, 0.05, 0.9], [0.49, 0.645, 0], 'amber', { round: 0.02 }),
      ...[-0.45, 0.45].map((z) => box([0.92, 0.24, 0.03], [0.49, 0.54, z], 'amber', { round: 0.012 })),
      box([0.17, 0.04, 0.93], [0.07, 0.665, 0], 'linen', { round: 0.015 }),
    ],
    apart: { by: { wide: [0.1, 0.4, 0], tall: [0.08, 0.36, 0] } },
  },
  {
    id: 'headboard',
    shapes: [box([0.06, 0.56, 0.9], [-1.06, 0.8, 0], 'porcelain', { round: 0.025 }), box([0.075, 0.07, 0.36], [-1.06, 0.97, 0], 'coal', { round: 0.02 })],
    apart: { by: { wide: [-0.4, 0, 0], tall: [-0.2, -0.27, 0] } },
  },
  {
    id: 'footboard',
    shapes: [box([0.06, 0.4, 0.9], [1.06, 0.66, 0], 'porcelain', { round: 0.025 }), box([0.075, 0.06, 0.36], [1.06, 0.78, 0], 'coal', { round: 0.02 })],
    apart: { by: { wide: [0.42, 0, 0], tall: [0.2, 0, 0] } },
  },
  { id: 'nearRail', shapes: rail(0.5), apart: { by: { wide: [0, -0.16, 0.55], tall: [0, -0.12, 0.4] } } },
  { id: 'farRail', shapes: rail(-0.5), apart: { by: { wide: [0, 0.26, -0.6], tall: [0, 0.2, -0.4] } } },
  {
    id: 'drip',
    module: 'pharmacy',
    at: [-0.98, 0, -0.56],
    label: [0.02, 0.38, 0],
    shapes: [
      tube(0.016, 1.5, [0, 1.17, 0], 'steel', { finish: 'metal', sides: 8 }),
      ...pipe([[-0.15, 1.96, 0], [-0.13, 1.9, 0], [0.13, 1.9, 0], [0.15, 1.96, 0]], 0.011, 'steel', { finish: 'metal' }),
      box([0.17, 0.26, 0.05], [0.13, 1.73, 0.01], 'linen', { finish: 'glass', round: 0.02 }),
      box([0.145, 0.15, 0.035], [0.13, 1.685, 0.01], 'amber', { round: 0.015 }),
      tube(0.018, 0.07, [0.13, 1.565, 0.01], 'linen', { finish: 'glass', sides: 8 }),
      box([0.14, 0.21, 0.1], [0.03, 1.2, 0.04], 'porcelain', { round: 0.02 }),
      box([0.09, 0.06, 0.01], [0.03, 1.245, 0.093], 'coal'),
      box([0.05, 0.012, 0.012], [0.02, 1.245, 0.096], 'amber', { finish: 'glow' }),
      ...pipe([[0.13, 1.54, 0.01], [0.13, 1.4, 0.04], [0.06, 1.3, 0.06]], 0.005, 'linen'),
      ...pipe([[0.06, 1.1, 0.06], [0.13, 0.96, 0.1], [0.2, 0.92, 0.16]], 0.005, 'linen'),
    ],
    apart: { by: { wide: [-1.3, 0.12, 0.3], tall: [-0.3, 0.7, 0.2] } },
  },
  {
    id: 'scan',
    lies: 0, isSheet: true,
    module: 'radiology',
    at: [-0.28, 1.5, -0.62],
    label: [0, -0.27, 0.03],
    turn: [0, 0.22, 0],
    shapes: [
      box([0.64, 0.45, 0.04], [0, 0, 0], 'graphite', { round: 0.015 }),
      box([0.59, 0.4, 0.004], [0, 0, 0.021], 'coal'),
      box([0.016, 0.32, 0.004], [0, -0.01, 0.026], 'film', { finish: 'glow' }),
      ...[-1, 1].map((side) => box([0.13, 0.011, 0.004], [side * 0.078, 0.15, 0.026], 'film', { turn: [0, 0, side * -0.12], finish: 'glow' })),
      ...ribs,
      box([0.07, 0.014, 0.004], [-0.235, 0.165, 0.026], 'amber', { finish: 'glow' }),
    ],
    apart: { by: { wide: [-0.42, 0.68, 0.4], tall: [-0.24, 0.8, 0.3] }, turn: [0, 0.34, 0], grow: 1.12 },
  },
  {
    // What carries the screen stays with the far rail's side of the bed.
    id: 'arm',
    shapes: pipe([[-0.28, 0.42, -0.6], [-0.28, 1.2, -0.66], [-0.28, 1.5, -0.66]], 0.018, 'steel', { finish: 'metal', sides: 8 }),
    apart: { by: { wide: [0.1, 0, -0.7], tall: [0, 0.1, -0.5] } },
  },
  {
    id: 'table',
    shapes: [
      box([0.4, 0.035, 0.86], [0.66, 0.99, 0], 'porcelain', { round: 0.015 }),
      box([0.06, 0.92, 0.05], [0.66, 0.52, -0.56], 'steel', { finish: 'metal' }),
      box([0.46, 0.045, 0.07], [0.66, 0.06, -0.56], 'graphite', { round: 0.015 }),
      box([0.06, 0.045, 0.5], [0.45, 0.06, -0.34], 'graphite', { round: 0.015 }),
      box([0.06, 0.045, 0.5], [0.87, 0.06, -0.34], 'graphite', { round: 0.015 }),
    ],
    apart: { by: { wide: [0.6, -0.2, -0.9], tall: [0.2, 0.25, -0.7] } },
  },
  {
    id: 'samples',
    lies: 0.5,
    module: 'lab',
    at: [0.66, 1.06, -0.2],
    label: [0, -0.06, 0.05],
    shapes: [
      box([0.3, 0.02, 0.1], [0, -0.04, 0], 'graphite'),
      box([0.3, 0.02, 0.1], [0, 0.02, 0], 'graphite'),
      ...[-0.14, 0.14].map((x) => box([0.02, 0.08, 0.1], [x, -0.01, 0], 'graphite')),
      ...['brick', 'amber', 'brick', 'amber'].flatMap((cap, i) => {
        const x = -0.09 + i * 0.06
        return [
          tube(0.018, 0.15, [x, 0.04, 0], 'linen', { finish: 'glass', sides: 8 }),
          tube(0.014, 0.08, [x, 0.008, 0], cap === 'brick' ? 'brick' : 'linen', { sides: 8 }),
          tube(0.022, 0.035, [x, 0.125, 0], cap, { sides: 8 }),
        ]
      }),
    ],
    apart: { by: { wide: [-0.04, 1.12, 0.3], tall: [-0.39, 1.18, 0.3] }, turn: [0.1, 0.3, 0], grow: 1.9 },
  },
  {
    id: 'token',
    lies: 0.3, isSheet: true,
    module: 'appointments',
    at: [0.66, 1.012, 0.06],
    turn: [-Math.PI / 2, 0, 0.12],
    label: [0, -0.115, 0],
    shapes: [
      box([0.15, 0.21, 0.006], [0, 0, 0], 'linen'),
      box([0.15, 0.035, 0.007], [0, 0.088, 0], 'amber'),
      ...digit(2, -0.03, 0.005, 0.034),
      ...digit(4, 0.03, 0.005, 0.034),
      box([0.09, 0.007, 0.004], [0, -0.068, 0.003], 'print'),
      box([0.06, 0.007, 0.004], [0, -0.084, 0.003], 'print'),
    ],
    apart: { by: { wide: [0.92, 1.12, 0.2], tall: [0.33, 1.2, 0.2] }, turn: [0, 0.3, -0.07], grow: 2.1 },
  },
  {
    id: 'bill',
    lies: 0.3, isSheet: true,
    module: 'billing',
    at: [0.66, 1.012, 0.28],
    turn: [-Math.PI / 2, 0, -0.1],
    label: [0, -0.16, 0],
    shapes: [
      box([0.15, 0.3, 0.006], [0, 0, 0], 'linen'),
      box([0.07, 0.012, 0.004], [-0.025, 0.12, 0.003], 'coal'),
      ...[0.08, 0.05, 0.02, -0.01, -0.04].flatMap((y, i) => [
        box([0.05 + (i % 3) * 0.012, 0.007, 0.004], [-0.032 + (i % 3) * 0.006, y, 0.003], 'print'),
        box([0.022, 0.007, 0.004], [0.048, y, 0.003], 'print'),
      ]),
      box([0.12, 0.003, 0.004], [0, -0.07, 0.003], 'coal'),
      box([0.12, 0.028, 0.004], [0, -0.105, 0.003], 'amber'),
    ],
    apart: { by: { wide: [1.6, 0.2, -0.1], tall: [-1.5, -2.12, 0.1] }, turn: [0, 0.3, 0.06], grow: 1.8 },
  },
  {
    id: 'chart',
    lies: 0.2, isSheet: true,
    module: 'records',
    at: [1.1, 0.62, 0.16],
    turn: [0, Math.PI / 2, 0],
    label: [0, -0.19, 0],
    shapes: [
      box([0.26, 0.36, 0.016], [0, 0, 0], 'graphite', { round: 0.008 }),
      box([0.22, 0.3, 0.006], [0, -0.015, 0.01], 'linen'),
      box([0.1, 0.035, 0.02], [0, 0.16, 0.012], 'steel', { finish: 'metal' }),
      box([0.1, 0.012, 0.004], [-0.04, 0.1, 0.013], 'coal'),
      // The fever curve on the first sheet.
      ...pipe([[-0.085, -0.01, 0.015], [-0.05, 0.03, 0.015], [-0.015, 0.0, 0.015], [0.025, 0.05, 0.015], [0.055, 0.01, 0.015], [0.088, 0.02, 0.015]], 0.004, 'amber'),
      ...[-0.06, -0.085, -0.11, -0.135].map((y, i) => box([0.17 - (i % 2) * 0.04, 0.007, 0.004], [-(i % 2) * 0.02, y, 0.013], 'print')),
    ],
    apart: { by: { wide: [1.26, -0.72, 0.1], tall: [-0.2, -1.72, 0.2] }, turn: [0, 0.3, 0.05], grow: 1.5 },
  },
]

/** The middle of the bed as it stands: it turns around this point. */
export const MIDDLE = [0, 0.92, 0]

const at = { x: 0, y: 0, apart: 0, labels: 0 }

/**
 * Where the bed is at each fifth of the scroll. `x` and `y` are parts of the screen away
 * from its middle; `w` and `h` how many metres fit across it, so fewer is closer.
 */
export const POSES = {
  wide: [
    { ...at, x: 0.215, y: -0.02, w: 4.9, h: 2.75, yaw: -0.62, pitch: 0.24, sway: 1 },
    { ...at, x: -0.2, y: -0.01, w: 4.6, h: 2.5, yaw: 0, pitch: 0.03, sway: 0.25 },
    { ...at, x: 0, y: -0.035, w: 6.2, h: 4.5, yaw: -0.32, pitch: 0.14, sway: 0.35, apart: 1, labels: 1 },
    { ...at, x: 0.2, y: -0.01, w: 4.8, h: 2.75, yaw: -1.02, pitch: 0.3, sway: 0.6 },
    { ...at, x: 0, y: -0.02, w: 5, h: 3.5, yaw: -0.5, pitch: 0.22, sway: 1 },
  ],
  tall: [
    { ...at, x: 0, y: -0.27, w: 2.65, h: 5.6, yaw: -0.62, pitch: 0.24, sway: 1 },
    { ...at, x: 0, y: -0.17, w: 2.6, h: 3.6, yaw: 0, pitch: 0.03, sway: 0.25 },
    { ...at, x: 0, y: -0.06, w: 3.2, h: 6.05, yaw: -0.22, pitch: 0.14, sway: 0.25, apart: 1, labels: 1 },
    { ...at, x: 0, y: -0.17, w: 2.6, h: 3.6, yaw: -1.02, pitch: 0.3, sway: 0.6 },
    { ...at, x: 0, y: -0.03, w: 2.75, h: 3.8, yaw: -0.5, pitch: 0.22, sway: 1 },
  ],
}
