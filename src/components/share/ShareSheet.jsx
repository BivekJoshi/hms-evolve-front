import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { SHARE_KINDS } from '../../constants/share.js'
import { signedMoney } from '../../utils/format.js'
import { formatPaperPeriod, formatPastDay } from '../../utils/hospitalTime.js'

const cell = { borderBottom: '1px solid #999', py: 0.5, px: 0.5, textAlign: 'left', verticalAlign: 'top' }
const right = { ...cell, textAlign: 'right', whiteSpace: 'nowrap' }
const strong = { fontWeight: 700 }

function Row({ cells, as = 'td', sx }) {
  return (
    <Box component="tr" sx={{ breakInside: 'avoid' }}>
      {cells.map(({ value, isMoney }, index) => <Box component={as} key={index} sx={{ ...(isMoney ? right : cell), ...sx }}>{value}</Box>)}
    </Box>
  )
}

const text = (value) => ({ value })
const money = (value) => ({ value: typeof value === 'number' ? signedMoney(value) : value, isMoney: true })

/** A doctor's statement on paper. The headings stand on each page of a long one. */
function ShareSheet({ statement: { from, to, run, doctor, kinds, totals, lines, hospital } }) {
  const table = { width: '100%', borderCollapse: 'collapse', mb: 2.5 }
  return (
    <Box component="article" aria-label="Statement" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '9.5pt', lineHeight: 1.4 }}>
      <Letterhead hospital={hospital} title={`Share of fees, ${formatPaperPeriod(from, to)}`} />
      <Box sx={{ mb: 2, fontSize: '11pt' }}><b>{doctor.name}</b>{run && `, payroll ${run.runNo}${run.status === 'DRAFT' ? ' (not finished)' : ''}`}</Box>
      <Box component="table" sx={table}>
        <thead><Row as="th" cells={[text('Kind of work'), money('Number'), money('Refunded'), money('Came in'), money('Share')]} /></thead>
        <tbody>
          {kinds.map((row) => <Row key={row.kind} cells={[text(SHARE_KINDS[row.kind].label), money(String(row.count)), money(String(row.refunds)), money(row.cameIn), money(row.share)]} />)}
          <Row sx={strong} cells={[text('In all'), money(''), money(''), money(totals.cameIn), money(totals.share)]} />
        </tbody>
      </Box>
      <Box component="table" sx={table}>
        <thead><Row as="th" cells={[text('Day'), text('Bill'), text('Work'), money('Billed'), money('Discount'), money('Amount'), money('%'), money('Share')]} /></thead>
        <tbody>
          {lines.map((line) => (
            <Row
              key={line.key}
              cells={[
                { value: <Box component="span" sx={{ whiteSpace: 'nowrap' }}>{formatPastDay(line.day, 'AD')}</Box> },
                text(line.billNo),
                text([`${line.isRefund ? 'Refund: ' : ''}${SHARE_KINDS[line.kind].one}`, line.what && `${line.what}${line.quantity > 1 ? ` × ${line.quantity}` : ''}`, line.patient && `${line.patient.name} (no. ${line.patient.patientNo})`].filter(Boolean).join(', ')),
                money(line.amount),
                money(line.discount === 0 ? '' : line.discount),
                money(line.basis),
                money(String(line.percent)),
                money(line.share),
              ]}
            />
          ))}
        </tbody>
      </Box>
      <Box>Billed before tax, less the line’s part of the bill’s discount, times the percentage of the day the bill was paid. A refund takes back the same amount on the day of the refund.</Box>
    </Box>
  )
}

export default ShareSheet
