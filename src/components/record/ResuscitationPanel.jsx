import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { RESUSCITATION, RESUSCITATION_FIELDS } from '../../constants/record.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** What to do if the heart or breathing stops. Without a decision, everything is done. */
function ResuscitationPanel({ decisions, canDecide, ask }) {
  const [now, ...earlier] = decisions
  const decide = () =>
    ask({
      title: 'If the heart or breathing stops',
      text: 'The newest decision counts. Earlier ones stay on record.',
      fields: RESUSCITATION_FIELDS,
      change: (values) => ({ part: 'resuscitation', values }),
      submitLabel: 'Save decision',
    })

  return (
    <Panel title="If the heart stops" action={canDecide && <Button size="small" variant="outlined" onClick={decide}>{now ? 'Change' : 'Decide'}</Button>}>
      {!now && <Typography color="textSecondary">No decision on record, so everything is done.</Typography>}
      {now && (
        <Box>
          <StatusChip status={now.choice} meta={RESUSCITATION} />
          <Typography sx={{ mt: 1 }}>{now.reason}</Typography>
          <Typography variant="body2" color="textSecondary">
            {now.decidedBy}, {formatPastDay(now.createdAt)}. Talked over with: {now.discussedWith}
          </Typography>
        </Box>
      )}
      {earlier.length > 0 && (
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>
          Before: {earlier.map((decision) => `${RESUSCITATION[decision.choice].label} (${decision.decidedBy}, ${formatPastDay(decision.createdAt)})`).join('; ')}
        </Typography>
      )}
    </Panel>
  )
}

export default ResuscitationPanel
