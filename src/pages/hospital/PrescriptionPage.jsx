import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import PageLoader from '../../components/common/PageLoader.jsx'
import DispenseForm from '../../components/pharmacy/DispenseForm.jsx'
import AllergyAlert from '../../components/visit/AllergyAlert.jsx'
import { describeBed } from '../../constants/admission.js'
import { GENDER_LABELS } from '../../constants/booking.js'
import { usePrescription } from '../../hooks/usePharmacy.js'
import { ageFrom, formatDay, formatTime } from '../../utils/hospitalTime.js'

/** Fill one prescription. */
function PrescriptionPage() {
  const { consultationId } = useParams()
  const { data: prescription, isPending, error } = usePrescription(consultationId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, weight, stay } = prescription
  const age = ageFrom(patient.dateOfBirth)
  const about = [
    age === null ? null : `${age} years`,
    GENDER_LABELS[patient.gender],
    `Patient no. ${patient.patientNo}`,
    weight && `${weight.kg} kg on ${formatDay(weight.takenAt)}`,
  ]

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto' }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2.2rem', md: '2.75rem' }, mb: 0.5 }}>
        {patient.name}
      </Typography>
      <Typography color="text.secondary">{about.filter(Boolean).join(' · ')}</Typography>
      {stay && <Typography sx={{ fontWeight: 600 }}>Admitted: {describeBed(stay)}</Typography>}
      <Typography color="text.secondary" sx={{ mb: 2.5 }}>
        Prescribed by {prescription.doctor}, {formatDay(prescription.finishedAt)}, {formatTime(prescription.finishedAt)}
      </Typography>
      <Box sx={{ mb: 2.5 }}>
        <AllergyAlert allergies={prescription.allergies} checked={prescription.allergiesChecked} />
      </Box>
      <DispenseForm key={prescription.id} prescription={prescription} taxRules={prescription.taxRules} deposit={prescription.deposit} insurances={prescription.insurances} stay={stay} />
    </Box>
  )
}

export default PrescriptionPage
