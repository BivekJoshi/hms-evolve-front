import Chip from '@mui/material/Chip'

/** A status as a chip. `meta` maps each status to `{ label, color }` (constants/kyb.js). */
function StatusChip({ status, meta }) {
  const { label, color } = meta[status] ?? { label: status, color: 'default' }
  return <Chip size="small" variant="outlined" label={label} color={color} sx={{ fontWeight: 600 }} />
}

export default StatusChip
