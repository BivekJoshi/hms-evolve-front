import Box from '@mui/material/Box'
import QrCode from '../common/QrCode.jsx'
import { GENDER_LABELS } from '../../constants/booking.js'
import { describeAge, formatPaperDay } from '../../utils/hospitalTime.js'

/** Only on paper. */
const paper = { display: 'none', '@media print': { display: 'flex' }, alignItems: 'center', color: '#000', bgcolor: '#fff', border: '1px solid #000', overflow: 'hidden', breakInside: 'avoid' }
const clamp = (lines) => ({ display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere' })

/** "#123": the patient search takes it as this number and nothing else, so a scanner works in every search field. */
const NumberCode = ({ patient, size }) => (
  <Box sx={{ flexShrink: 0, lineHeight: 0, '& svg': { width: size, height: size } }}>
    <QrCode value={`#${patient.patientNo}`} />
  </Box>
)

/** What the band says about allergies. Which ones is on the record: the band only makes people look. */
function sayAllergies({ allergies, allergiesChecked }) {
  if (allergies.length > 0) return 'ALLERGY'
  return allergiesChecked ? null : 'Allergies not asked yet'
}

/** A strip to go around the wrist, as wide as the usual band (25 mm). */
export function Wristband({ patient, health }) {
  const alert = sayAllergies(health)
  return (
    <Box component="article" aria-label="Wristband" sx={{ ...paper, gap: '3mm', width: '125mm', height: '25mm', px: '2mm', fontSize: '9pt', lineHeight: 1.25 }}>
      <NumberCode patient={patient} size="21mm" />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ ...clamp(2), fontSize: patient.name.length > 28 ? '9pt' : '12pt', fontWeight: 700, lineHeight: 1.15 }}>{patient.name}</Box>
        <Box>No. <Box component="strong" sx={{ fontSize: '12pt' }}>{patient.patientNo}</Box></Box>
        <Box>{[GENDER_LABELS[patient.gender], describeAge(patient)].filter(Boolean).join(', ')}</Box>
        {patient.dateOfBirth && <Box>Born {formatPaperDay(patient.dateOfBirth)}</Box>}
      </Box>
      {alert && <Box sx={{ flexShrink: 0, maxWidth: '27mm', border: '2px solid #000', p: '1.5mm', textAlign: 'center', fontWeight: 800, fontSize: alert === 'ALLERGY' ? '13pt' : '9pt' }}>{alert}</Box>}
    </Box>
  )
}

/** What the patient takes home and brings along next time, as big as a bank card. Nothing medical on it. */
export function PatientCard({ patient, hospital }) {
  const { name, address, phone, line } = hospital
  return (
    <Box component="article" aria-label="Patient card" sx={{ ...paper, flexDirection: 'column', alignItems: 'stretch', width: '86mm', height: '54mm', p: '3mm', borderRadius: '3mm', fontSize: '8.5pt', lineHeight: 1.3 }}>
      <Box sx={{ borderBottom: '1px solid #000', pb: '1.5mm', textAlign: 'center' }}>
        <Box sx={{ ...clamp(1), fontSize: name.length > 34 ? '9pt' : '11pt', fontWeight: 700 }}>{name}</Box>
        <Box sx={{ ...clamp(1), fontSize: '7pt' }}>{[address, phone].filter(Boolean).join(' · ')}</Box>
        {line && <Box sx={{ ...clamp(1), fontSize: '7pt' }}>{line}</Box>}
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', gap: '3mm' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ ...clamp(3), fontSize: patient.name.length > 28 ? '9pt' : '11.5pt', fontWeight: 700, lineHeight: 1.2 }}>{patient.name}</Box>
          <Box sx={{ my: '1mm' }}>Patient no. <Box component="strong" sx={{ fontSize: '13pt' }}>{patient.patientNo}</Box></Box>
          {patient.dateOfBirth && <Box>Born {formatPaperDay(patient.dateOfBirth)}</Box>}
          {patient.phone && <Box>Phone {patient.phone}</Box>}
        </Box>
        <NumberCode patient={patient} size="27mm" />
      </Box>
    </Box>
  )
}
