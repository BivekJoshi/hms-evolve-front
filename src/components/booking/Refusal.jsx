import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { appointmentPath } from '../../constants/routes.js'

/**
 * Why a booking, a check-in or an order was refused. Some refusals are only a question, such as a
 * second visit on one day: `labels` (ANYWAY in constants/booking.js) names the answer, and
 * `onAnyway(anyway)` sends the same again with everything that was answered so far.
 */
function Refusal({ mutation, labels, onAnyway, sx }) {
  const { error, variables } = mutation
  if (!error) return null

  const label = labels?.[error.code]
  const anyway = [...(variables?.anyway ?? []), error.code]
  const otherId = error.data?.appointmentId
  return (
    <Alert severity={label ? 'warning' : 'error'} sx={sx}>
      {error.message}
      {(label || otherId) && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
          {label && <Button size="small" variant="outlined" color="inherit" onClick={() => onAnyway(anyway)}>{label}</Button>}
          {otherId && <Button size="small" color="inherit" component={RouterLink} to={appointmentPath(otherId)}>Open that visit</Button>}
        </Box>
      )}
    </Alert>
  )
}

export default Refusal
