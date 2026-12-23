import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { ImagingReports } from '../imaging/ImagingReportSheet.jsx'
import { LabReports } from '../lab/LabPrintouts.jsx'
import { GENDER_LABELS } from '../../constants/booking.js'
import { describeAge, formatPaperDay } from '../../utils/hospitalTime.js'

const heading = { fontWeight: 700, fontSize: '13pt', mb: 1.5, breakAfter: 'avoid' }

/** Names of what was asked for and has no report yet. What was cancelled is not waited for. */
const missing = (order, items) => (order && order.status !== 'CANCELLED' ? items.filter((item) => !item.report).map((item) => item.name) : [])

/** Every result and report of a package on one paper: the same reports as each has on its own. Only on paper. */
function PackageReportSheet({ sale }) {
  const { patient, hospital, labOrder, imagingOrder } = sale
  const hasLab = labOrder?.tests.some((test) => test.report)
  const hasImaging = imagingOrder?.studies.some((study) => study.report)
  const waiting = [...missing(labOrder, labOrder?.tests), ...missing(imagingOrder, imagingOrder?.studies)]

  return (
    <Box component="article" aria-label="Results of the package" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.45 }}>
      <Letterhead hospital={hospital} title={sale.name} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, mb: 2.5 }}>
        <Box>
          <Box sx={{ fontWeight: 700 }}>{patient.name}</Box>
          <Box>{[describeAge(patient), GENDER_LABELS[patient.gender], `Patient no. ${patient.patientNo}`].filter(Boolean).join(' · ')}</Box>
        </Box>
        <Box sx={{ textAlign: 'right' }}>{formatPaperDay(sale.createdAt)}</Box>
      </Box>
      {hasLab && (
        <Box component="section" sx={{ mb: 4 }}>
          <Box sx={heading}>Laboratory</Box>
          <LabReports order={labOrder} />
        </Box>
      )}
      {hasImaging && (
        <Box component="section" sx={{ mb: 4 }}>
          <Box sx={heading}>Radiology</Box>
          <ImagingReports order={imagingOrder} />
        </Box>
      )}
      {waiting.length > 0 && <Box>Not ready yet: {waiting.join(', ')}.</Box>}
      {!sale.isWhole && <Box>This paper has the {labOrder ? 'laboratory' : 'radiology'} part of the package only.</Box>}
    </Box>
  )
}

export default PackageReportSheet
