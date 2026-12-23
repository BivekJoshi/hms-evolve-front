import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import { sayBlood } from '../../helper/blood.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** Earlier reactions of a patient to blood: nobody gives them more without having seen this. */
function ReactionsAlert({ reactions }) {
  if (!reactions.length) return null
  return (
    <Alert severity="error">
      <strong>This patient has reacted to blood</strong>
      {reactions.map((reaction) => (
        <Box key={reaction.id} sx={{ mt: 0.5 }}>
          {formatPastMoment(reaction.createdAt)}, unit {reaction.unitNo} ({sayBlood(reaction)}): {reaction.signs}. {reaction.finding ? `Found: ${reaction.finding}` : 'The laboratory has not found out why yet.'}
        </Box>
      ))}
    </Alert>
  )
}

export default ReactionsAlert
