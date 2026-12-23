import FormDialog from '../../form/FormDialog.jsx'
import { toWorkDoctor, workDoctorFields } from '../../constants/share.js'
import { useBillingOptions } from '../../hooks/useBilling.js'

/** Name or correct the doctor who carried a service out, on a bill or on a stay's account. `ids` say which line it is. */
function WorkDoctorDialog({ line, ids, mutation, onClose }) {
  const { data: options } = useBillingOptions()
  const { description, carriedOutBy } = line
  const offered = options?.doctors ?? []
  // Somebody whose account is switched off since is still who it was.
  const doctors = carriedOutBy && !offered.some((doctor) => doctor.id === carriedOutBy.id) ? [carriedOutBy, ...offered] : offered
  return (
    <FormDialog
      title={`Who carried out ${description}?`}
      text="It counts for the doctor’s share of the fees. It is not printed on the bill."
      fields={workDoctorFields(doctors, Boolean(carriedOutBy))}
      initialValues={{ doctorId: carriedOutBy?.id }}
      mutation={mutation}
      toPayload={(values) => ({ ...ids, ...toWorkDoctor(values) })}
      submitLabel="Save"
      onClose={onClose}
      onSaved={onClose}
    />
  )
}

export default WorkDoctorDialog
