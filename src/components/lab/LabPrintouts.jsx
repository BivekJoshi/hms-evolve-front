import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { describeFlag, describeRange, SAMPLE_TYPES } from '../../constants/lab.js'
import { GENDER_LABELS } from '../../constants/booking.js'
import { groupDigits } from '../../utils/format.js'
import { describeAge, formatDay, formatPaperDay, formatPaperMoment, formatTime } from '../../utils/hospitalTime.js'

/** Only on paper: the page shows the same things its own way. */
const paper = { display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.45 }
const cell = { textAlign: 'left', verticalAlign: 'top', py: 0.5, pr: 2, borderBottom: '1px solid #bbb' }

const REPORT_COLUMNS = [['Test', '34%'], ['Result', '18%'], ['Unit', '14%'], ['Normal', '20%'], ['Note', '14%']]

/** The results of an order as they stand on paper, and who made them. On a package's paper as well. */
export function LabReports({ order }) {
  const reported = order.tests.filter((test) => test.report)
  const enteredBy = [...new Set(reported.map((test) => test.report.enteredBy))].join(', ')

  return (
    <>
      {reported.map((test) => (
        <Box key={test.id} sx={{ mb: 3, breakInside: 'avoid' }}>
          <Box sx={{ fontWeight: 700, mb: 0.5 }}>{test.name}</Box>
          <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {REPORT_COLUMNS.map(([heading, width]) => (
                  <Box component="th" key={heading} sx={{ ...cell, width, fontSize: '9pt' }}>{heading}</Box>
                ))}
              </tr>
            </thead>
            <tbody>
              {test.report.results.map((result) => {
                const flag = describeFlag(result.flag, result.isCritical)
                return (
                  <tr key={result.position}>
                    <Box component="td" sx={cell}>{result.name}</Box>
                    <Box component="td" sx={{ ...cell, fontWeight: flag ? 700 : 400 }}>{groupDigits(result.value)}</Box>
                    <Box component="td" sx={cell}>{result.unit}</Box>
                    <Box component="td" sx={cell}>{describeRange(result)}</Box>
                    <Box component="td" sx={{ ...cell, fontWeight: 700 }}>{flag}</Box>
                  </tr>
                )
              })}
            </tbody>
          </Box>
          <Box sx={{ fontSize: '9pt', mt: 0.5 }}>
            Reported {formatPaperMoment(test.report.createdAt)}
            {test.outsideLab && `. Measured by ${test.outsideLab}`}
            {test.report.version > 1 && '. Corrected: replaces an earlier report.'}
          </Box>
        </Box>
      ))}
      <Box sx={{ mt: 6, ml: 'auto', width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center' }}>{enteredBy}</Box>
    </>
  )
}

/** The report the patient takes away: current results only, with a note on any that was corrected. */
export function LabReportSheet({ order }) {
  const { patient, hospital } = order

  return (
    <Box component="article" aria-label="Lab report" sx={paper}>
      <Letterhead hospital={hospital} title="Laboratory report" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, mb: 2 }}>
        <Box>
          <Box sx={{ fontWeight: 700 }}>{patient.name}</Box>
          <Box>{[describeAge(patient), GENDER_LABELS[patient.gender], `Patient no. ${patient.patientNo}`].filter(Boolean).join(' · ')}</Box>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Box>Ordered by {order.orderedBy}</Box>
          <Box>{formatPaperDay(order.createdAt)}</Box>
        </Box>
      </Box>
      <LabReports order={order} />
    </Box>
  )
}

/** For the tube: who it is from and which sample it is, and not what is being tested. Too small for both dates: always the English one. */
export function SampleLabel({ order, sample }) {
  return (
    <Box component="article" aria-label="Sample label" sx={{ ...paper, width: '50mm', fontSize: '9pt' }}>
      <Box sx={{ fontSize: '16pt', fontWeight: 700, lineHeight: 1.1 }}>{sample.sampleNo}</Box>
      <Box sx={{ fontWeight: 700 }}>{order.patient.name}</Box>
      <Box>Patient no. {order.patient.patientNo} · {SAMPLE_TYPES[sample.type]}</Box>
      <Box>{formatDay(sample.takenAt, 'AD')}, {formatTime(sample.takenAt)}</Box>
    </Box>
  )
}
