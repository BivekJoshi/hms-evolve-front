import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import DispenseForm from '../../components/pharmacy/DispenseForm.jsx'
import { useBillingOptions } from '../../hooks/useBilling.js'

/** Sell to someone without a prescription: only medicines anyone may buy. */
function PharmacySalePage() {
  const options = useBillingOptions() // for the taxes in force
  const [customerName, setCustomerName] = useState('')

  if (options.isPending) return <PageLoader />
  if (options.error) return <Alert severity="error">{options.error.message}</Alert>

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto' }}>
      <PageHeader title="Sell without a prescription" description="Only medicines that anyone may buy. Others need a prescription from a doctor here." />
      <DispenseForm taxRules={options.data.taxRules} buyer={{ customerName: customerName.trim() }}>
        <TextField
          label="Customer name"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          helperText="Optional, for the receipt"
          slotProps={{ htmlInput: { maxLength: 120 } }}
        />
      </DispenseForm>
    </Box>
  )
}

export default PharmacySalePage
