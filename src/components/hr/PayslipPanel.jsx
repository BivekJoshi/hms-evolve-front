import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import PayLines from './PayLines.jsx'
import Panel from '../common/Panel.jsx'
import { PAYMENT_METHODS } from '../../constants/billing.js'
import { PAY_LINE_KINDS, PER_BASIS, sayDays } from '../../constants/hr.js'
import { fromPayLines, toPayLines } from '../../helper/payLines.js'
import { useSaveExtras } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

/** One person's payslip beside the list. While the payroll is a draft, lines for this month can be added. Give it the person as `key`. */
function PayslipPanel({ payroll, slip, onPrint, onPay, onCancelPayment }) {
  const save = useSaveExtras()
  const [extras, setExtras] = useState(null) // being typed, or null
  const isDraft = payroll.status === 'DRAFT'
  const payrollId = payroll.id
  const staffId = slip.userId

  const facts = [
    `${formatMoney(slip.rate)} ${PER_BASIS[slip.basis]}`,
    slip.employedDays < slip.periodDays && `employed ${slip.employedDays} of ${sayDays(slip.periodDays)}`,
    slip.unpaidDays > 0 && `${sayDays(slip.unpaidDays)} of unpaid leave`,
    (slip.daysWorked > 0 || slip.basis !== 'MONTHLY') && `came on ${sayDays(slip.daysWorked)}, ${slip.hoursWorked} hours`,
  ].filter(Boolean)

  return (
    <Panel title={slip.person.name} note={slip.jobTitle} action={<Button size="small" startIcon={<PrintOutlined />} onClick={onPrint}>Print</Button>}>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 1.5 }}>{facts.join(' · ')}</Typography>
      {slip.openEntries > 0 && slip.basis === 'HOURLY' && <Alert severity="warning" sx={{ mb: 1.5 }}>{slip.openEntries === 1 ? 'Once' : `${slip.openEntries} times`} they did not press the button when leaving. No hours are counted for that. Correct it under Attendance.</Alert>}
      {[...slip.lines, ...slip.extras].map((line, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75, borderTop: `1px solid ${tokens.lineSoft}`, color: line.kind === 'EMPLOYER' ? 'text.secondary' : undefined }}>
          <span>{line.name}{line.kind === 'EMPLOYER' && ` (${PAY_LINE_KINDS.EMPLOYER.toLowerCase()})`}</span>
          <Box component="span" sx={{ whiteSpace: 'nowrap' }}>{line.kind === 'DEDUCTION' && '− '}{formatMoney(line.amount)}</Box>
        </Box>
      ))}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, pt: 1.25, borderTop: `1px solid ${tokens.lineStrong}`, fontWeight: 700, fontSize: '1.125rem', color: slip.net < 0 ? 'error.main' : undefined }}>
        <span>To be paid</span>
        <span>{formatMoney(slip.net)}</span>
      </Box>

      {isDraft && !extras && (
        <Button
          size="small"
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={() => {
            save.reset()
            setExtras(toPayLines(slip.extras))
          }}
        >
          Add or take off this month
        </Button>
      )}
      {isDraft && extras && (
        <Box component="form" noValidate sx={{ mt: 2.5 }} onSubmit={(event) => {
          event.preventDefault()
          save.mutate({ id: payrollId, staffId, extras: fromPayLines(extras) }, { onSuccess: () => setExtras(null) })
        }}>
          <Typography sx={{ fontWeight: 600, mb: 1.5 }}>Only for this month</Typography>
          <PayLines lines={extras} onChange={setExtras} disabled={save.isPending} />
          {save.isError && <Alert severity="error" sx={{ mt: 1.5 }}>{save.error.message}</Alert>}
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
            <Button type="submit" variant="contained" size="small" loading={save.isPending}>Save</Button>
            <Button size="small" color="inherit" onClick={() => setExtras(null)}>Cancel</Button>
          </Box>
        </Box>
      )}

      {payroll.status === 'FINAL' && slip.payment && (
        <Box sx={{ mt: 2 }}>
          <Typography>Paid on {formatDay(slip.payment.paidOn)}, {PAYMENT_METHODS[slip.payment.method].toLowerCase()}{slip.payment.reference && `, ${slip.payment.reference}`}. Written down by {slip.payment.createdBy}.</Typography>
          <Button size="small" color="error" sx={{ ml: -1 }} onClick={() => onCancelPayment(slip.payment.id)}>Cancel payment</Button>
        </Box>
      )}
      {payroll.status === 'FINAL' && !slip.payment && slip.net > 0 && <Button variant="contained" size="small" sx={{ mt: 2 }} onClick={onPay}>Write down payment</Button>}
    </Panel>
  )
}

export default PayslipPanel
