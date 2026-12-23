import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { PER_BASIS, sayDays } from '../../constants/hr.js'
import { formatMoney } from '../../utils/format.js'
import { formatPaperPeriod } from '../../utils/hospitalTime.js'

const cell = { borderBottom: '1px solid #999', py: 0.6, px: 0.5, textAlign: 'left' }
const right = { ...cell, textAlign: 'right' }

/** A payslip on paper. */
function PayslipSheet({ slip, hospital, fromDay, toDay }) {
  const lines = [...slip.lines, ...slip.extras]
  const employer = lines.filter((line) => line.kind === 'EMPLOYER')
  const facts = [
    ['Name', slip.person.name],
    ['Job', slip.jobTitle],
    ['Staff number', slip.person.staffNo],
    ['Department', slip.person.department],
    ['PAN', slip.person.panNo],
    ['Bank', [slip.person.bankName, slip.person.bankAccount].filter(Boolean).join(', ')],
    ['Rate', slip.rate > 0 ? `${formatMoney(slip.rate)} ${PER_BASIS[slip.basis]}` : 'Share of fees only'],
    ['Days employed', `${slip.employedDays} of ${slip.periodDays}`],
    ['Unpaid leave', slip.unpaidDays > 0 && sayDays(slip.unpaidDays)],
    ['Worked', slip.basis === 'HOURLY' ? `${slip.hoursWorked} hours` : sayDays(slip.daysWorked)],
  ].filter(([, value]) => value)

  return (
    <Box component="article" aria-label="Payslip" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.5 }}>
      <Letterhead hospital={hospital} title={`Payslip, ${formatPaperPeriod(fromDay, toDay)}`} />
      <Box component="dl" sx={{ m: 0, mb: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 4 }}>
        {facts.map(([label, value]) => (
          <Box key={label} sx={{ display: 'flex', gap: 1 }}>
            <Box component="dt" sx={{ minWidth: '30mm' }}>{label}</Box>
            <Box component="dd" sx={{ m: 0, fontWeight: 600 }}>{value}</Box>
          </Box>
        ))}
      </Box>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <Box component="th" sx={cell}>What for</Box>
            <Box component="th" sx={right}>Pay</Box>
            <Box component="th" sx={right}>Taken off</Box>
          </tr>
        </thead>
        <tbody>
          {lines.filter((line) => line.kind !== 'EMPLOYER').map((line, i) => (
            <tr key={i}>
              <Box component="td" sx={cell}>{line.name}</Box>
              <Box component="td" sx={right}>{line.kind === 'EARNING' && formatMoney(line.amount)}</Box>
              <Box component="td" sx={right}>{line.kind === 'DEDUCTION' && formatMoney(line.amount)}</Box>
            </tr>
          ))}
          <tr>
            <Box component="td" sx={{ ...cell, fontWeight: 700 }}>Total</Box>
            <Box component="td" sx={{ ...right, fontWeight: 700 }}>{formatMoney(slip.gross)}</Box>
            <Box component="td" sx={{ ...right, fontWeight: 700 }}>{formatMoney(slip.deductions)}</Box>
          </tr>
        </tbody>
      </Box>
      <Box sx={{ textAlign: 'right', fontWeight: 700, fontSize: '13pt', mt: 1.5 }}>To be paid {formatMoney(slip.net)}</Box>
      {employer.length > 0 && <Box sx={{ mt: 2 }}>Paid by the hospital on top: {employer.map((line) => `${line.name} ${formatMoney(line.amount)}`).join(', ')}</Box>}
    </Box>
  )
}

export default PayslipSheet
