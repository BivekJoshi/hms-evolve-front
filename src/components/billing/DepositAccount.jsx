import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DepositBalances from './DepositBalances.jsx'
import DepositSlip from './DepositSlip.jsx'
import TakeDepositDialog from './TakeDepositDialog.jsx'
import Columns from '../common/Columns.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { DEPOSIT_CHANGES, DEPOSIT_POTS, GIVE_BACK_FIELDS, PAYMENT_METHODS } from '../../constants/billing.js'
import { billPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useGiveBackDeposit } from '../../hooks/useDeposits.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** One line of the history: what happened, how much, and what was left. */
function Entry({ entry, canOpenBill, onPrint }) {
  const { pot, change, amount, balance, method, reason, receiptNo, bill, createdAt, createdBy } = entry
  return (
    <Box component="li" sx={{ display: 'flex', gap: 2, py: 1.25, borderTop: `1px solid ${tokens.line}`, alignItems: 'center', flexWrap: 'wrap' }}>
      <Box sx={{ flex: '1 1 220px' }}>
        <Typography sx={{ fontWeight: 600 }}>
          {DEPOSIT_CHANGES[change]}{' '}
          {bill && (canOpenBill ? <Link component={RouterLink} to={billPath(bill.id)}>bill {bill.billNo}</Link> : `bill ${bill.billNo}`)}
          {method && `by ${PAYMENT_METHODS[method].toLowerCase()}`}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {[DEPOSIT_POTS[pot], reason, `${formatDay(createdAt)}, ${formatTime(createdAt)}`, createdBy].filter(Boolean).join(' · ')}
        </Typography>
      </Box>
      <Box sx={{ textAlign: 'right' }}>
        <Typography sx={{ fontWeight: 700, color: amount < 0 ? 'error.main' : 'primary.main' }}>{amount < 0 ? '−' : '+'} {formatMoney(Math.abs(amount))}</Typography>
        <Typography variant="body2" color="textSecondary">{formatMoney(balance)} left</Typography>
      </Box>
      {receiptNo && (
        <Button size="small" variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => onPrint(receiptNo)} aria-label={`Print receipt ${receiptNo}`}>
          No. {receiptNo}
        </Button>
      )}
    </Box>
  )
}

/** One patient's money here, as useDeposit reads it: take more, give back, and every change so far. `onPrint` gets a receipt. */
function DepositAccount({ account, onPrint }) {
  const { can } = useAuth()
  const giveBack = useGiveBackDeposit()
  const [dialog, setDialog] = useState(null) // { name: 'take' } | { name: 'give', requestKey } | null
  const giveKey = dialog?.requestKey
  const { patient, hospital, entries } = account
  const isEmpty = !patient.deposit.TREATMENT && !patient.deposit.MEDICINE
  const close = () => setDialog(null)
  const print = (receiptNo) => onPrint(<DepositSlip hospital={hospital} patient={patient} entries={entries.filter((entry) => entry.receiptNo === receiptNo)} />)

  return (
    <>
      <Columns
        sideFirst
        side={
          <Panel
            title="Deposit"
            action={
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {can('bill:refund') && !isEmpty && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="inherit"
                    onClick={() => {
                      giveBack.reset()
                      setDialog({ name: 'give', requestKey: newRequestKey() })
                    }}
                  >
                    Give back
                  </Button>
                )}
                {can('bill:create') && (
                  <Button size="small" variant="contained" onClick={() => setDialog({ name: 'take' })}>
                    Take deposit
                  </Button>
                )}
              </Box>
            }
          >
            <DepositBalances deposit={patient.deposit} />
            {!can('bill:refund') && !isEmpty && <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>An admin or accountant can give it back.</Typography>}
          </Panel>
        }
      >
        <Panel title="History">
          {entries.length === 0 && <Typography color="textSecondary">Nothing paid in yet.</Typography>}
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {entries.map((entry) => (
              <Entry key={entry.id} entry={entry} canOpenBill={can('bill:view')} onPrint={print} />
            ))}
          </Box>
        </Panel>
      </Columns>
      {dialog?.name === 'take' && <TakeDepositDialog patient={patient} onClose={close} onSaved={close} />}
      {dialog?.name === 'give' && (
        <FormDialog
          title={`Give money back to ${patient.name}`}
          text={`Treatment: ${formatMoney(patient.deposit.TREATMENT)}. Medicines only: ${formatMoney(patient.deposit.MEDICINE)}.`}
          fields={GIVE_BACK_FIELDS}
          initialValues={{ pot: patient.deposit.TREATMENT ? 'TREATMENT' : 'MEDICINE', method: 'CASH' }}
          mutation={giveBack}
          toPayload={(values) => ({ patientId: patient.id, ...values, requestKey: giveKey })}
          submitLabel="Give back"
          onClose={close}
          onSaved={close}
        />
      )}
    </>
  )
}

export default DepositAccount
