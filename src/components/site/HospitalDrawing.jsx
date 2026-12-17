import Box from '@mui/material/Box'
import { useSiteView } from '../../hooks/useSiteView.js'
import { tokens } from '../../theme/tokens.js'

// The windows of each part of the building, from the top: `*` has its light on.
const MAIN = ['..*..', '*...*', '..*..', '.*...']
const LEFT = ['.*', '..', '*.']
const RIGHT = ['*..', '..*']

// How much of `mark` is in each colour, in percent; the rest is the ground. By night the building steps back, and its lights are what one sees.
const DAY = { far: 9, near: 18, lawn: 27, tree: 42, wing: 74, main: 94, window: 22, path: 40 }
const NIGHT = { far: 6, near: 10, lawn: 13, tree: 18, wing: 20, main: 28, window: 12, path: 20 }

const Windows = ({ x, y, rows, lit, unlit }) =>
  rows.flatMap((row, line) => [...row].map((window, column) => <rect key={`${line}-${column}`} x={x + column * 46} y={y + line * 44} width="30" height="30" rx="7" fill={window === '*' ? lit : unlit} />))

const Tree = ({ x, y, size, fill }) => (
  <>
    <rect x={x - 3} y={y} width="6" height={522 - y} fill={fill} />
    <circle cx={x} cy={y} r={size} fill={fill} />
  </>
)

// It fills a frame like a picture, or it stands in the open: then all of it is seen, and its land goes on to both sides.
const FRAMED = { viewBox: '0 0 1000 600', preserveAspectRatio: 'xMidYMax slice' }
const OPEN = { viewBox: '130 90 740 510', preserveAspectRatio: 'xMidYMax meet' }

/**
 * A hospital below the hills, in this hospital's own two colours: what stands on its page
 * until it has a picture. All of it is mixed from `ground`, what it is drawn on, and `mark`.
 * With `isOpen` it has no frame. To its left only the lawn goes on: words stand there.
 */
function HospitalDrawing({ ground, mark, isOpen, sx }) {
  const { isDark } = useSiteView()
  const color = Object.fromEntries(Object.entries(isDark ? NIGHT : DAY).map(([part, share]) => [part, `color-mix(in srgb, ${mark} ${share}%, ${ground})`]))
  const light = { lit: tokens.accent, unlit: color.window }

  return (
    <Box component="svg" aria-hidden {...(isOpen ? OPEN : FRAMED)} sx={{ display: 'block', width: '100%', ...(isOpen ? { maxWidth: 960, mx: 'auto', overflow: 'visible' } : { bgcolor: ground }), ...sx }}>
      <circle cx="664" cy="166" r="56" fill={tokens.accent} />
      <path d="M14 522 112 398l40 34 110-168 76 70 70-90 104 92 96-118 88 92 92-66 80 78 132-84 92 82 98-86 130 118 120 168Z" fill={color.far} />
      <path d="M-40 522C70 520 90 428 200 414c70-9 110 6 172 16 122 20 250-52 372-30 122 22 176 22 256-6C1150 342 1250 522 1480 522Z" fill={color.near} />
      <rect x="-4000" y="518" width="8000" height="82" fill={color.lawn} />

      <Tree x={176} y={446} size={40} fill={color.tree} />
      <Tree x={128} y={474} size={27} fill={color.tree} />
      <Tree x={846} y={452} size={38} fill={color.tree} />
      <Tree x={898} y={478} size={25} fill={color.tree} />

      <path d="M230 522V334a12 12 0 0 1 12-12h122v200Z" fill={color.wing} />
      <path d="M636 522V366h142a12 12 0 0 1 12 12v144Z" fill={color.wing} />
      <path d="M360 522V228a14 14 0 0 1 14-14h252a14 14 0 0 1 14 14v294Z" fill={color.main} />
      <Windows x={258} y={348} rows={LEFT} {...light} />
      <Windows x={650} y={392} rows={RIGHT} {...light} />
      <Windows x={393} y={278} rows={MAIN} {...light} />

      <path d="M493 230h14v9h9v14h-9v9h-14v-9h-9v-14h9Z" fill={ground} />
      <path d="M468 522v-58h64v58Z" fill={tokens.accent} />
      <path d="M498 464h4v58h-4Z" fill={color.main} />
      <rect x="440" y="452" width="120" height="12" rx="6" fill={color.tree} />
      <path d="M468 518h64l56 82H412Z" fill={color.path} />
    </Box>
  )
}

export default HospitalDrawing
