import { useState } from 'react'
import { Navigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import SearchPicker from '../../components/common/SearchPicker.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import MedicinePicker from '../../components/pharmacy/MedicinePicker.jsx'
import LineRow from '../../components/purchasing/LineRow.jsx'
import { fullName } from '../../constants/pharmacy.js'
import { purchasePath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useStockAlerts } from '../../hooks/usePharmacy.js'
import { useCreatePurchase, useSuppliers } from '../../hooks/usePurchasing.js'
import { formatMoney } from '../../utils/format.js'

const FIELDS = [
  { name: 'quantity', label: 'Quantity', min: 1 },
  { name: 'unitCost', label: 'Price for one', step: 0.01, width: 130 },
]

const amountOf = (line) => (Number(line.quantity) || 0) * (Number(line.unitCost) || 0)

/** Order medicines from one supplier. What runs low can be filled in at once. */
function NewPurchasePage() {
  const [supplier, setSupplier] = useState(null)
  const [lines, setLines] = useState([])
  const [note, setNote] = useState('')
  const [problem, setProblem] = useState('')
  const [requestKey] = useState(newRequestKey)
  const { data: alerts } = useStockAlerts()
  const create = useCreatePurchase()

  const isListed = (medicine) => lines.some((line) => line.medicine.id === medicine.id)
  const low = (alerts?.low ?? []).filter((medicine) => !isListed(medicine))
  const add = (medicines) => setLines((current) => [...current, ...medicines.map((medicine) => ({ medicine, quantity: '', unitCost: '' }))])
  const change = (medicineId, name, value) => setLines((current) => current.map((line) => (line.medicine.id === medicineId ? { ...line, [name]: value } : line)))

  const handleSubmit = () => {
    const missing = !supplier ? 'Choose a supplier.' : !lines.length ? 'Add at least one medicine.' : lines.some((line) => !(Number(line.quantity) > 0)) ? 'Enter how many of each medicine.' : ''
    setProblem(missing)
    if (missing) return
    const body = { supplierId: supplier.id, note, requestKey, lines: lines.map((line) => ({ medicineId: line.medicine.id, quantity: Number(line.quantity), unitCost: Number(line.unitCost) || 0 })) }
    create.mutate(body)
  }

  // Not from the mutation: the guard below would still see unsaved changes and stop it.
  if (create.isSuccess) return <Navigate to={purchasePath(create.data.order.id)} replace />

  return (
    <Box>
      <UnsavedGuard hasChanges={lines.length > 0} />
      <PageHeader title="New order" />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
        <Panel title="Supplier">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' }, gap: 2 }}>
            <SearchPicker label="Supplier" required value={supplier} onChange={setSupplier} useSearch={useSuppliers} params={{ active: true }} getNote={(row) => row.phone} />
            <TextField label="Note to the supplier" value={note} onChange={(event) => setNote(event.target.value)} slotProps={{ htmlInput: { maxLength: 255 } }} />
          </Box>
        </Panel>
        <Panel title="Medicines" action={low.length > 0 && <Button size="small" variant="outlined" onClick={() => add(low)}>Add {low.length} running low</Button>}>
          <Box sx={{ maxWidth: 520, mb: lines.length ? 2 : 0 }}>
            <MedicinePicker key={lines.length} forOrdering value={null} label="Add a medicine" onChange={(medicine) => medicine && !isListed(medicine) && add([medicine])} />
          </Box>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {lines.map((line) => (
              <LineRow
                key={line.medicine.id}
                title={fullName(line.medicine)}
                note={`${line.medicine.available} in stock`}
                fields={FIELDS}
                values={line}
                onChange={(name, value) => change(line.medicine.id, name, value)}
                amount={amountOf(line)}
                onRemove={() => setLines((current) => current.filter((item) => item !== line))}
              />
            ))}
          </Box>
          {lines.length > 0 && <Typography sx={{ textAlign: 'right', fontWeight: 700, fontSize: '1.1rem', pt: 1.5, pr: { md: 6.5 } }}>Total {formatMoney(lines.reduce((sum, line) => sum + amountOf(line), 0))}</Typography>}
        </Panel>
        <ActionRow>
          {(problem || create.isError) && <Alert severity="error">{problem || create.error.message}</Alert>}
          <Button variant="contained" size="large" loading={create.isPending} onClick={handleSubmit}>Save order</Button>
        </ActionRow>
      </Box>
    </Box>
  )
}

export default NewPurchasePage
