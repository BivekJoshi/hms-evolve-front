import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DepositBalances from '../billing/DepositBalances.jsx'
import PaymentDialog from '../billing/PaymentDialog.jsx'
import TakeDepositDialog from '../billing/TakeDepositDialog.jsx'
import Totals from '../billing/Totals.jsx'
import Panel from '../common/Panel.jsx'
import { billPath, depositPath, emergencyPath } from '../../constants/routes.js'
import { calculateBill, coveredBy } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDischarge } from '../../hooks/useAdmissions.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** What the stay has come to, the deposit against it, and the final bill. */
function StayAccount({ admission }) {
  const { can } = useAuth()
  const navigate = useNavigate()
  const discharge = useDischarge()
  const [dialog, setDialog] = useState(null) // 'deposit' | 'bill' | null
  const { id, status, patient, account, deposit, paidBill, readyAt, leaving, emergencyDue } = admission
  const sums = calculateBill(account.lines, account.taxRules)
  const covered = coveredBy(deposit, sums)
  const isOpen = !paidBill && status !== 'CANCELLED'
  const canBill = can('admission:manage') && can('bill:create')

  return (
    <>
      <Panel
        title={isOpen ? 'Account so far' : 'Account'}
        action={
          paidBill && (
            <Button size="small" variant="contained" component={RouterLink} to={billPath(paidBill.id)}>
              Open final bill
            </Button>
          )
        }
      >
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mb: 1.5 }}>
          {account.lines.map((line, index) => (
            <Box component="li" key={index} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
              <Box>
                <Typography>{line.description}</Typography>
                {(line.quantity > 1 || line.kind === 'BED') && (
                  <Typography variant="body2" color="textSecondary">
                    {line.quantity}{line.kind === 'BED' && (line.quantity === 1 ? ' day' : ' days')} × {formatMoney(line.unitPrice)}
                  </Typography>
                )}
              </Box>
              <Typography sx={{ fontWeight: 600 }}>{formatMoney(line.quantity * line.unitPrice)}</Typography>
            </Box>
          ))}
        </Box>
        {emergencyDue && (
          <Alert severity="warning" sx={{ mb: 1.5 }} action={<Button color="inherit" size="small" component={RouterLink} to={emergencyPath(emergencyDue.id)}>Open</Button>}>
            The emergency visit before this stay is not paid: {formatMoney(emergencyDue.total)}. It is not on this account.
          </Alert>
        )}
        {isOpen && <Totals sums={sums} fromDeposit={covered} />}
        {isOpen && (
          <Box sx={{ display: 'grid', gap: 1.25, mt: 2 }}>
            {status === 'ADMITTED' && covered < sums.total && <Alert severity="warning">The deposit does not cover this any more. Ask for another deposit.</Alert>}
            {leaving?.resultsToCome > 0 && (
              <Alert severity="warning">
                {leaving.resultsToCome === 1 ? 'One order for tests or scans is' : `${leaving.resultsToCome} orders for tests or scans are`} not finished yet, but already on this account.
              </Alert>
            )}
            {!readyAt && <Alert severity="info">The final bill can be made once the doctor has written the discharge summary.</Alert>}
            {readyAt && canBill && (
              <Button
                variant="contained"
                size="large"
                onClick={() => {
                  discharge.reset()
                  setDialog('bill')
                }}
              >
                {status === 'DISCHARGED' ? 'Make the final bill again' : 'Final bill and discharge'}
              </Button>
            )}
          </Box>
        )}
      </Panel>

      <Panel
        title="Deposit"
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" color="inherit" component={RouterLink} to={depositPath(patient.id)}>
              History
            </Button>
            {can('bill:create') && (
              <Button size="small" variant="outlined" onClick={() => setDialog('deposit')}>
                Take deposit
              </Button>
            )}
          </Box>
        }
      >
        <DepositBalances deposit={deposit} />
      </Panel>

      {dialog === 'deposit' && <TakeDepositDialog patient={patient} onClose={() => setDialog(null)} onSaved={() => setDialog(null)} />}
      {dialog === 'bill' && (
        <PaymentDialog
          patientId={patient.id}
          patientName={patient.name}
          lines={account.lines}
          mutation={discharge}
          toRequest={(payment) => ({ id, payment })}
          submitLabel={status === 'DISCHARGED' ? 'Take payment' : 'Take payment and discharge'}
          onClose={() => setDialog(null)}
          onSaved={({ bill }) => navigate(billPath(bill.id))}
        />
      )}
    </>
  )
}

export default StayAccount
