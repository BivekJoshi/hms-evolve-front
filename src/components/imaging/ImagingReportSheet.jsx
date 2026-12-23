import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { GENDER_LABELS } from '../../constants/booking.js'
import { describeAge, formatPaperDay, formatPaperMoment } from '../../utils/hospitalTime.js'

/** The reports of an order as they stand on paper, and who signs them. On a package's paper as well. */
export function ImagingReports({ order }) {
  const reported = order.studies.filter((study) => study.report)
  const signedBy = [...new Set(reported.map(({ report }) => report.readBy ?? report.writtenBy))].join(', ')

  return (
    <>
      {reported.map(({ id, name, takenAt, report }) => (
        <Box key={id} sx={{ mb: 3, breakInside: 'avoid' }}>
          <Box sx={{ fontWeight: 700, fontSize: '12pt' }}>{name}</Box>
          <Box sx={{ fontSize: '9pt', mb: 1 }}>Taken {formatPaperMoment(takenAt)}</Box>
          <Box sx={{ whiteSpace: 'pre-line' }}>{report.findings}</Box>
          <Box sx={{ mt: 1, fontWeight: 700 }}>Conclusion</Box>
          <Box sx={{ whiteSpace: 'pre-line' }}>{report.impression}</Box>
          {report.version > 1 && <Box sx={{ fontSize: '9pt', mt: 0.5 }}>Corrected: replaces an earlier report.</Box>}
        </Box>
      ))}
      <Box sx={{ mt: 6, ml: 'auto', width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center' }}>{signedBy}</Box>
    </>
  )
}

/** The report the patient takes away. Only on paper: the page shows the same things its own way. */
function ImagingReportSheet({ order }) {
  const { patient, hospital } = order

  return (
    <Box component="article" aria-label="Radiology report" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.5 }}>
      <Letterhead hospital={hospital} title="Radiology report" />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, mb: 2.5 }}>
        <Box>
          <Box sx={{ fontWeight: 700 }}>{patient.name}</Box>
          <Box>{[describeAge(patient), GENDER_LABELS[patient.gender], `Patient no. ${patient.patientNo}`].filter(Boolean).join(' · ')}</Box>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Box>Ordered by {order.orderedBy}</Box>
          <Box>{formatPaperDay(order.createdAt)}</Box>
        </Box>
      </Box>
      <ImagingReports order={order} />
    </Box>
  )
}

export default ImagingReportSheet
