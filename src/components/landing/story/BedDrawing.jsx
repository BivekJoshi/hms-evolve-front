import Box from '@mui/material/Box'
import { MODULES } from '../../../constants/landing.js'
import { drawBed } from './drawBed.js'
import PartName from './PartName.jsx'
import { POSES } from './bedModel.js'

const drawings = {
  whole: drawBed(POSES.wide[0]),
  wide: drawBed({ ...POSES.wide[2], isApart: true, layout: 'wide' }),
  tall: drawBed({ ...POSES.tall[2], isApart: true, layout: 'tall' }),
}

/** The bed as a drawing: `view` is "whole", or its parts spread out with their names, "wide" or "tall". */
function BedDrawing({ view = 'whole', sx }) {
  const { width, height, sides, labels } = drawings[view]
  return (
    <Box sx={{ position: 'relative', aspectRatio: `${width} / ${height}`, ...sx }}>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
        {sides.map(({ d, fill, opacity }, i) => (
          // The edge in the same colour closes the hairline between two sides.
          <path key={i} d={d} fill={fill} stroke={fill} strokeWidth={0.6} strokeLinejoin="round" opacity={opacity} />
        ))}
      </svg>
      {view !== 'whole' && (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {MODULES.map((module) => {
            const { left, top } = labels.find((label) => label.module === module.id)
            return <PartName key={module.id} module={module} style={{ left: `${left}%`, top: `${top}%`, transform: 'translateX(-50%)' }} />
          })}
        </Box>
      )}
    </Box>
  )
}

export default BedDrawing
