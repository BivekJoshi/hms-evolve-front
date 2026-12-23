import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PaymentDialog from '../billing/PaymentDialog.jsx'
import ActionRow from '../common/ActionRow.jsx'
import Panel from '../common/Panel.jsx'
import { describeBed } from '../../constants/admission.js'
import { billPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { usePayEmergency, usePutTestsOnStay } from '../../hooks/useEmergency.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** What is still to be paid for an emergency visit, all on one bill, and the bills so far. */
function AccountPanel({ visit }) {
  const { can } = useAuth()
  const [isPaying, setIsPaying] = useState(false)
  const pay = usePayEmergency()
  const putOnStay = usePutTestsOnStay()
  const { id, patient, account } = visit
  const { lines, total, stay, bills } = account

  return (
    <Panel title="To pay" note={visit.endedAt ? undefined : 'More may be added while the patient is here'}>
      {lines.length === 0 && <Typography color="textSecondary">{bills.some((bill) => !bill.isRefunded) ? 'Everything is paid.' : 'Nothing to pay yet.'}</Typography>}
      {lines.map((line, index) => (
        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderBottom: `1px solid ${tokens.line}` }}>
          <Typography>{line.description}</Typography>
          <Typography sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatMoney(line.amount)}</Typography>
        </Box>
      ))}
      {lines.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.25, mb: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>Total with tax</Typography>
          <Typography sx={{ fontWeight: 700 }}>{formatMoney(total)}</Typography>
        </Box>
      )}
      <ActionRow>
        {putOnStay.isError && <Alert severity="error">{putOnStay.error.message}</Alert>}
        {lines.length > 0 && can('bill:create') && (
          <Button
            variant="contained"
            onClick={() => {
              pay.reset()
              setIsPaying(true)
            }}
          >
            Take payment
          </Button>
        )}
        {stay && can('admission:manage') && <Button variant="outlined" loading={putOnStay.isPending} onClick={() => putOnStay.mutate({ id })}>Put tests on the hospital stay ({describeBed(stay)})</Button>}
        {bills.map((bill) => (
          <Button key={bill.id} color="inherit" component={RouterLink} to={billPath(bill.id)}>
            Bill {bill.billNo}, {formatMoney(bill.total)}, {bill.isRefunded ? 'refunded' : formatMoment(bill.createdAt)}
          </Button>
        ))}
      </ActionRow>
      {isPaying && (
        <PaymentDialog
          patientId={patient.id}
          patientName={patient.name}
          lines={lines}
          mutation={pay}
          toRequest={(payment) => ({ id, payment })}
          submitLabel="Take payment"
          onClose={() => setIsPaying(false)}
          onSaved={() => setIsPaying(false)}
        />
      )}
    </Panel>
  )
}

export default AccountPanel
