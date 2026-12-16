import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import InsuranceCard from './InsuranceCard.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CARD_FIELDS, insurerField } from '../../constants/insurance.js'
import { useAddInsurance, useRemoveInsurance, useUpdateInsurance } from '../../hooks/useInsurance.js'

/** What one patient is insured with, as usePatientInsurance reads it. */
function InsuranceList({ insurance: { patient, insurances, insurers } }) {
  const add = useAddInsurance()
  const update = useUpdateInsurance()
  const remove = useRemoveInsurance()
  const [dialog, setDialog] = useState(null) // { name: 'add' | 'edit' | 'remove', insurance? } | null
  const chosen = dialog?.insurance
  const chosenId = chosen?.id
  const patientId = patient.id
  const free = insurers.filter((insurer) => !insurances.some((item) => item.insurer.id === insurer.id))

  const close = () => setDialog(null)
  const open = (next) => {
    for (const mutation of [add, update, remove]) mutation.reset()
    setDialog(next)
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Typography color="textSecondary">
          {insurances.length > 0 && 'Claims are not made here yet. If the insurer has a discount, you can tick it when the patient pays.'}
          {insurances.length === 0 && (insurers.length ? 'No insurance on record.' : 'No insurance on record. An admin has to add the insurers first.')}
        </Typography>
        {free.length > 0 && <Button variant="contained" onClick={() => open({ name: 'add' })} sx={{ flexShrink: 0 }}>Add insurance</Button>}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 2.5 }}>
        {insurances.map((insurance) => (
          <InsuranceCard
            key={insurance.id}
            patientId={patientId}
            insurance={insurance}
            onEdit={() => open({ name: 'edit', insurance })}
            onRemove={() => open({ name: 'remove', insurance })}
          />
        ))}
      </Box>

      {dialog?.name === 'add' && (
        <FormDialog
          title={`Insurance of ${patient.name}`}
          fields={[insurerField(free), ...CARD_FIELDS]}
          initialValues={free.length === 1 ? { insurerId: free[0].id } : undefined}
          mutation={add}
          toPayload={(values) => ({ patientId, ...values, insurerId: Number(values.insurerId) })}
          submitLabel="Add insurance"
          onClose={close}
          onSaved={close}
        />
      )}
      {dialog?.name === 'edit' && (
        <FormDialog
          title={chosen.insurer.name}
          fields={CARD_FIELDS}
          initialValues={chosen}
          mutation={update}
          toPayload={(values) => ({ patientId, id: chosenId, ...values })}
          submitLabel="Save changes"
          onClose={close}
          onSaved={close}
        />
      )}
      {dialog?.name === 'remove' && (
        <FormDialog
          title={`Remove ${chosen.insurer.name}?`}
          text="Only if it was recorded by mistake or the patient no longer has it. An insurance that has ended shows as ended by itself."
          fields={[]}
          mutation={remove}
          toPayload={() => ({ patientId, id: chosenId })}
          submitLabel="Remove insurance"
          onClose={close}
          onSaved={close}
        />
      )}
    </>
  )
}

export default InsuranceList
