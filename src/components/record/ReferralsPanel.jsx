import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { LETTER_STATUS, REFERRAL_STATUS, REPLY_FIELDS } from '../../constants/record.js'
import { formatPastDay, formatPastMoment } from '../../utils/hospitalTime.js'

const URGENT = { URGENT: { label: 'Urgent', color: 'error' } }

/** One referral in full, with what this doctor can do about it. */
function Referral({ referral, ask, onPrint }) {
  const { id, from, to, toPlace, status, reply, isFromMe, isToMe, visitAt } = referral
  const isOpen = status === 'SENT' || status === 'ACCEPTED'
  const part = `referrals/${id}/answer`
  const mayReply = isOpen && (isToMe || (isFromMe && !to))

  const accept = () =>
    ask({ title: 'Accept this referral?', text: 'The front desk then books an appointment with you.', change: () => ({ part, values: { answer: 'ACCEPT' } }), submitLabel: 'Accept' })
  const answer = (title, kind, label) => ask({ title, fields: [{ ...REPLY_FIELDS[0], label }], change: (values) => ({ part, values: { ...values, answer: kind } }), submitLabel: 'Save answer' })
  const cancel = () => ask({ title: 'Cancel this referral?', change: () => ({ part: `referrals/${id}/cancel` }), submitLabel: 'Cancel referral' })

  return (
    <Panel
      title={`${from.name} to ${to?.name ?? toPlace}`}
      note={[`No. ${referral.referralNo}`, formatPastDay(referral.createdAt), visitAt && `appointment ${formatPastMoment(visitAt)}`].filter(Boolean).join(' · ')}
      action={
        <Box sx={{ display: 'flex', gap: 1 }}>
          {referral.isUrgent && isOpen && <StatusChip status="URGENT" meta={URGENT} />}
          <StatusChip status={status} meta={to ? REFERRAL_STATUS : LETTER_STATUS} />
        </Box>
      }
    >
      <Typography sx={{ fontWeight: 600 }}>{referral.reason}</Typography>
      <Typography sx={{ mt: 0.5, whiteSpace: 'pre-line' }}>{referral.summary}</Typography>
      {reply && (
        <Alert severity={status === 'DECLINED' ? 'warning' : 'success'} icon={false} sx={{ mt: 2, whiteSpace: 'pre-line' }}>
          <strong>{status === 'DECLINED' ? 'Declined' : 'Answer'}, {formatPastDay(referral.answeredAt)}</strong>
          <br />
          {reply}
        </Alert>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
        {isToMe && status === 'SENT' && <Button size="small" variant="contained" onClick={accept}>Accept</Button>}
        {mayReply && (
          <Button size="small" variant={isToMe && status === 'SENT' ? 'outlined' : 'contained'} onClick={() => answer(to ? 'Write back' : `Answer from ${toPlace}`, 'REPLY', to ? 'What you found, and what to do' : 'What they wrote')}>
            {to ? 'Write back' : 'Write down the answer'}
          </Button>
        )}
        <Button size="small" variant="outlined" onClick={() => onPrint(referral)}>Print letter</Button>
        {isToMe && isOpen && <Button size="small" color="inherit" onClick={() => answer('Decline this referral?', 'DECLINE', 'Why not')}>Decline</Button>}
        {isFromMe && isOpen && <Button size="small" color="inherit" onClick={cancel}>Cancel</Button>}
      </Box>
    </Panel>
  )
}

function ReferralsPanel({ referrals, ask, onPrint }) {
  if (referrals.length === 0) return <Typography color="textSecondary">This patient has not been referred to anyone.</Typography>
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 480px), 1fr))', gap: 2.5, alignItems: 'start' }}>
      {referrals.map((referral) => (
        <Referral key={referral.id} referral={referral} ask={ask} onPrint={onPrint} />
      ))}
    </Box>
  )
}

export default ReferralsPanel
