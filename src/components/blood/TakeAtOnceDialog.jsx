import Alert from '@mui/material/Alert'
import AnywayButton from './AnywayButton.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { FIT, ISSUE_FIELDS, RELEASE_REASON } from '../../constants/blood.js'
import { sayBlood } from '../../helper/blood.js'
import { useChangeSection } from '../../hooks/useRecords.js'
import { useFittingUnits } from '../../hooks/useBlood.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** A doctor takes a unit in an emergency, without a crossmatch. Only units that may go to this patient are offered. */
function TakeAtOnceDialog({ patient, request, onClose, onSaved }) {
  const { data, error } = useFittingUnits(patient.id, request.id)
  const change = useChangeSection(patient.id, 'blood')
  const isDecided = request.decisions.some((decision) => decision.kind === 'NO_CROSSMATCH')
  const options = (data?.units ?? []).map((unit) => ({
    value: String(unit.id),
    label: [`No. ${unit.unitNo}`, sayBlood(unit), `expires ${formatPastDay(unit.expiresAt)}`, unit.place, unit.fit !== 'OK' && FIT[unit.fit].label.toLowerCase()].filter(Boolean).join(', '),
  }))

  return (
    <FormDialog
      title={`Blood at once for ${patient.name}`}
      top={error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      text={data && (data.group ? `The patient is ${data.group}. No crossmatch is done.` : 'The patient’s group is not confirmed. No crossmatch is done, so only what suits every group is offered.')}
      fields={[
        { name: 'unitId', label: 'Unit', type: 'select', required: true, full: true, options, hint: data && options.length === 0 ? 'There is none in stock that this patient can have' : undefined },
        ...ISSUE_FIELDS,
        ...(isDecided ? [] : [RELEASE_REASON]),
      ]}
      mutation={change}
      toPayload={({ unitId, ...values }) => ({ patientId: patient.id, part: `blood/requests/${request.id}/release`, values: { ...values, unitId: Number(unitId) } })}
      submitLabel="Take the unit"
      errorAction={(failure, sendAgain) => <AnywayButton error={failure} sendAgain={sendAgain} labels={{ NOT_BEST_GROUP: 'Yes, all the same' }} />}
      onClose={onClose}
      onSaved={onSaved}
    />
  )
}

export default TakeAtOnceDialog
