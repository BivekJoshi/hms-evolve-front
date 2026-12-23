import Box from '@mui/material/Box'
import { PRIORITIES } from '../../constants/emergency.js'
import { tokens } from '../../theme/tokens.js'

/** How urgent a patient is: the number on its colour, and with `withLabel` the words. A question mark until somebody has looked. */
function PriorityMark({ priority, withLabel = false }) {
  const { label, ground, ink } = PRIORITIES[priority] ?? { label: 'Not looked at yet', ground: tokens.surface, ink: 'inherit' }
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontWeight: 600, whiteSpace: 'nowrap' }}>
      <Box
        component="span"
        role={withLabel ? undefined : 'img'}
        aria-label={withLabel ? undefined : priority ? `${priority}, ${label}` : label}
        sx={{ width: 28, height: 28, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '6px', bgcolor: ground, color: ink, fontWeight: 700, border: priority ? 'none' : `2px dashed ${tokens.fog}` }}
      >
        {priority ?? '?'}
      </Box>
      {withLabel && label}
    </Box>
  )
}

export default PriorityMark
