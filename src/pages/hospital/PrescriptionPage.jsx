import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import DispenseForm from '../../components/pharmacy/DispenseForm.jsx'
import AllergyAlert from '../../components/visit/AllergyAlert.jsx'
import { describeBed } from '../../constants/admission.js'
import { patientFacts } from '../../helper/patient.js'
import { usePrescription } from '../../hooks/usePharmacy.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** Fill one prescription. */
function PrescriptionPage() {
  const { consultationId } = useParams()
  const { data: prescription, isPending, error } = usePrescription(consultationId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, weight, stay } = prescription

  return (
    <Box>
      <RecordHeader
        name={patient.name}
        facts={[
          ...patientFacts(patient),
          ['Weight', weight && `${weight.kg} kg on ${formatDay(weight.takenAt)}`],
          ['Bed', stay && describeBed(stay)],
          ['Prescribed by', prescription.doctor],
          ['Prescribed', `${formatDay(prescription.finishedAt)}, ${formatTime(prescription.finishedAt)}`],
        ]}
      />
      <Box sx={{ mb: 2.5, display: 'grid', gap: 1.5, '&:empty': { display: 'none' } }}>
        <AllergyAlert allergies={prescription.allergies} checked={prescription.allergiesChecked} />
        {prescription.warnings.length > 0 && (
          <Alert severity="warning">
            <strong>The doctor was warned, and prescribed it all the same: {prescription.warningReason}</strong>
            {prescription.warnings.map((text) => <Box key={text}>{text}</Box>)}
          </Alert>
        )}
      </Box>
      <DispenseForm key={prescription.id} prescription={prescription} taxRules={prescription.taxRules} deposit={prescription.deposit} insurances={prescription.insurances} stay={stay} />
    </Box>
  )
}

export default PrescriptionPage
