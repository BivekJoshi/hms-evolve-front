import Alert from '@mui/material/Alert'
import FormDialog from '../../form/FormDialog.jsx'
import { useSetStayDoctor } from '../../hooks/useAdmissions.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDoctors } from '../../hooks/useDoctors.js'
import { useColleagues } from '../../hooks/useRecords.js'

/** Another doctor is responsible for the stay from now on. The desk reads the list it books from, a doctor that of their colleagues. */
function StayDoctorDialog({ admission, onClose }) {
  const { can } = useAuth()
  const isDoctor = can('consultation:write')
  const everyone = useDoctors({ enabled: !isDoctor })
  const colleagues = useColleagues(isDoctor)
  const change = useSetStayDoctor()
  const { data: doctors, error } = isDoctor ? colleagues : everyone
  if (error) return <Alert severity="error">{error.message}</Alert>
  if (!doctors) return null

  const { id, doctor: current, patient } = admission
  const options = doctors.filter((doctor) => doctor.id !== current.id).map(({ id: value, name, specialty }) => ({ value: String(value), label: [name, specialty].filter(Boolean).join(' · ') }))
  return (
    <FormDialog
      title={`Another doctor for ${patient.name}`}
      text="The ward calls them from now on, and results that come in after the patient has gone home go to them."
      fields={[{ name: 'doctorId', label: 'Doctor responsible', type: 'select', options, required: true, full: true }]}
      mutation={change}
      toPayload={({ doctorId }) => ({ id, doctorId: Number(doctorId) })}
      submitLabel="Change doctor"
      onClose={onClose}
      onSaved={onClose}
    />
  )
}

export default StayDoctorDialog
