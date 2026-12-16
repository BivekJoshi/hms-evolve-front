import Typography from '@mui/material/Typography'
import { formatDay } from '../../utils/hospitalTime.js'

/** Which days the figures above are compared with. */
function ComparedWith({ before }) {
  if (!before) return null
  const days = before.from === before.to ? formatDay(before.from) : `${formatDay(before.from)} to ${formatDay(before.to)}`
  return <Typography variant="body2" color="textSecondary" sx={{ mt: -1 }}>Compared with {days}.</Typography>
}

export default ComparedWith
