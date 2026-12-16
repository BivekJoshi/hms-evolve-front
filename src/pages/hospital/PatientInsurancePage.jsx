import { useState } from 'react'
import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import InsuranceCard from '../../components/insurance/InsuranceCard.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CARD_FIELDS, insurerField } from '../../constants/insurance.js'
import { useAddInsurance, usePatientInsurance, useRemoveInsurance, useUpdateInsurance } from '../../hooks/useInsurance.js'

/** What one patient is insured with. */
function PatientInsurancePage() {
  const { patientId } = useParams()
  const { data, isPending, error } = usePatientInsurance(patientId)
  const add = useAddInsurance()
  const update = useUpdateInsurance()
  const remove = useRemoveInsurance()
  const [dialog, setDialog] = useState(null) // { name: 'add' | 'edit' | 'remove', insurance? } | null
  const chosen = dialog?.insurance
  const chosenId = chosen?.id

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, insurances, insurers } = data
  const free = insurers.filter((insurer) => !insurances.some((item) => item.insurer.id === insurer.id))
  const close = () => setDialog(null)
  const open = (next) => {
    for (const mutation of [add, update, remove]) mutation.reset()
    setDialog(next)
  }

  return (
    <Box>
      <PageHeader
        title={patient.name}
        description={[`Patient no. ${patient.patientNo}`, patient.phone].filter(Boolean).join(' · ')}
        action={
          free.length > 0 && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => open({ name: 'add' })}>
              Add insurance
            </Button>
          )
        }
      />
      <Alert severity="info" sx={{ mb: 2.5 }}>Claims are not made here yet. If the insurer has a discount, you can tick it when the patient pays.</Alert>
      {insurances.length === 0 && <Typography color="textSecondary">{insurers.length ? 'No insurance on record.' : 'No insurance on record. An admin has to add the insurers first.'}</Typography>}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 2.5 }}>
        {insurances.map((insurance) => (
          <InsuranceCard
            key={insurance.id}
            patientId={patient.id}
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
    </Box>
  )
}

export default PatientInsurancePage
