import Box from '@mui/material/Box'
import { describeDose, SUMMARY_FIELDS } from '../../constants/visit.js'
import { GENDER_LABELS } from '../../constants/booking.js'
import { ageFrom, formatDay } from '../../utils/hospitalTime.js'

/**
 * The printed prescription, or with `stay` the discharge summary, which says more.
 * Never on screen: the page shows the same record above it.
 */
function PrescriptionSheet({ hospital, patient, doctor, consultation, stay }) {
  // A prescription goes to the pharmacy, so it carries only the diagnosis. Advice comes after the medicines.
  const printed = stay ? SUMMARY_FIELDS.filter((field) => field.name !== 'advice') : [{ name: 'diagnosis', label: 'Diagnosis' }]
  const age = ageFrom(patient.dateOfBirth)
  const about = [age === null ? null : `${age} years`, GENDER_LABELS[patient.gender], `Patient no. ${patient.patientNo}`].filter(Boolean)

  return (
    <Box component="article" aria-label={stay ? 'Discharge summary' : 'Prescription'} sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.5 }}>
      <Box sx={{ textAlign: 'center', borderBottom: '1.5px solid #000', pb: 1.5, mb: 2 }}>
        <Box sx={{ fontSize: '16pt', fontWeight: 700 }}>{hospital.name}</Box>
        <Box>{[hospital.address, hospital.phone].filter(Boolean).join(' · ')}</Box>
        {stay && <Box sx={{ mt: 1, fontWeight: 700 }}>Discharge summary</Box>}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, mb: 2 }}>
        <Box>
          <Box sx={{ fontWeight: 700 }}>{patient.name}</Box>
          <Box>{about.join(' · ')}</Box>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          {stay && <Box>Admitted {formatDay(stay.admittedAt)}</Box>}
          <Box>{stay && 'Discharged '}{formatDay(stay?.dischargedAt ?? consultation.finishedAt)}</Box>
        </Box>
      </Box>

      {printed.map(
        (field) =>
          consultation[field.name] && (
            <Box key={field.name} sx={{ mb: 2, whiteSpace: 'pre-line' }}>
              <strong>{field.label}:</strong> {consultation[field.name]}
            </Box>
          ),
      )}

      {consultation.medicines.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ fontSize: '18pt', fontWeight: 700, lineHeight: 1.2 }}>℞</Box>
          <Box component="ol" sx={{ m: 0, pl: 3 }}>
            {consultation.medicines.map((medicine, index) => (
              <Box component="li" key={index} sx={{ mb: 1, breakInside: 'avoid' }}>
                <strong>{medicine.name}</strong>
                {describeDose(medicine) && <Box>{describeDose(medicine)}</Box>}
                {medicine.instructions && <Box sx={{ fontStyle: 'italic' }}>{medicine.instructions}</Box>}
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {consultation.advice && <Box sx={{ mb: 2, whiteSpace: 'pre-line' }}><strong>Advice:</strong> {consultation.advice}</Box>}
      {consultation.followUpOn && <Box sx={{ mb: 2 }}><strong>Come back on:</strong> {formatDay(consultation.followUpOn)}</Box>}

      <Box sx={{ mt: 7, ml: 'auto', width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center', breakInside: 'avoid' }}>
        <Box sx={{ fontWeight: 700 }}>{doctor.name}</Box>
        {doctor.qualification && <Box>{doctor.qualification}</Box>}
        {doctor.registrationNo && <Box>Council no. {doctor.registrationNo}</Box>}
      </Box>
    </Box>
  )
}

export default PrescriptionSheet
