import { useState } from 'react'
import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import DispenseForm from '../../components/pharmacy/DispenseForm.jsx'
import AllergyAlert from '../../components/visit/AllergyAlert.jsx'
import { describeBed } from '../../constants/admission.js'
import { useAdmission } from '../../hooks/useAdmissions.js'
import { useBillingOptions } from '../../hooks/useBilling.js'

const DESCRIPTION = 'Only medicines that anyone may buy. Others need a prescription from a doctor here.'

/** Sell to someone without a prescription: only medicines anyone may buy. */
function CounterSale() {
  const options = useBillingOptions() // for the taxes in force
  const [customerName, setCustomerName] = useState('')

  if (options.isPending) return <PageLoader />
  if (options.error) return <Alert severity="error">{options.error.message}</Alert>

  return (
    <>
      <PageHeader title="Sell without a prescription" description={DESCRIPTION} />
      <DispenseForm taxRules={options.data.taxRules} buyer={{ customerName: customerName.trim() }}>
        <TextField
          label="Customer name"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          helperText="Optional, for the receipt"
          slotProps={{ htmlInput: { maxLength: 120 } }}
        />
      </DispenseForm>
    </>
  )
}

/** The same for a patient on the ward, such as cotton or a syringe: it goes on the stay's bill. */
function WardSale({ admissionId }) {
  const admission = useAdmission(admissionId)
  const patientId = admission.data?.patient.id
  const options = useBillingOptions(patientId, { enabled: Boolean(patientId) })

  const error = admission.error ?? options.error
  if (error) return <Alert severity="error">{error.message}</Alert>
  if (admission.isPending || options.isPending) return <PageLoader />

  const { patient, bed, status, care } = admission.data
  if (status !== 'ADMITTED') return <Alert severity="info">{patient.name} is no longer admitted.</Alert>

  return (
    <>
      <PageHeader title={patient.name} description={`${describeBed(bed)}. ${DESCRIPTION}`} />
      <Box sx={{ mb: 2.5 }}>
        <AllergyAlert allergies={care.allergies} checked={care.allergiesChecked} />
      </Box>
      <DispenseForm taxRules={options.data.taxRules} buyer={{ patientId }} deposit={options.data.deposit} insurances={options.data.insurances} stay={{ id: admissionId, ...bed }} />
    </>
  )
}

function PharmacySalePage() {
  const [searchParams] = useSearchParams()
  const admissionId = searchParams.get('admission')
  return <Box sx={{ maxWidth: 760, mx: 'auto' }}>{admissionId ? <WardSale admissionId={admissionId} /> : <CounterSale />}</Box>
}

export default PharmacySalePage
