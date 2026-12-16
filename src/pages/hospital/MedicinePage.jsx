import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import {
  CORRECTION_FIELDS,
  DELIVERY_FIELDS,
  fullName,
  MEDICINE_FIELDS,
  MEDICINE_FORMS,
  SALE_RULES,
  STOCK_CHANGES,
  toMedicinePayload,
  LATER,
  toWitness,
  WRITE_OFF_KINDS,
  writeOffFields,
} from '../../constants/pharmacy.js'
import { batchPatientsPath, registerPath, ROUTES } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useWitnesses, useWitnessFields } from '../../hooks/useControlled.js'
import { useCorrectStock, useMedicine, useReceiveStock, useUpdateMedicine, useWriteOffStock } from '../../hooks/usePharmacy.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

const movementColumns = [
  { label: 'When', nowrap: true, render: (row) => `${formatDay(row.createdAt)}, ${formatTime(row.createdAt)}` },
  { label: 'What', render: (row) => [row.kind ? `${STOCK_CHANGES[row.change]}, ${WRITE_OFF_KINDS[row.kind].toLowerCase()}` : STOCK_CHANGES[row.change], row.reason].filter(Boolean).join(': ') },
  { label: 'Batch', render: (row) => row.batchNo },
  {
    label: 'Change',
    align: 'right',
    render: (row) => <Typography sx={{ fontWeight: 700, color: row.quantity < 0 ? 'error.main' : 'primary.main' }}>{row.quantity > 0 ? `+${row.quantity}` : row.quantity}</Typography>,
  },
  { label: 'Left in batch', align: 'right', render: (row) => row.balance },
  { label: 'By', render: (row) => row.createdBy },
]

/** One medicine: its batches, and every change to them. */
function MedicinePage() {
  const { medicineId } = useParams()
  const query = useMedicine(medicineId)
  const { data: medicine, isPending, error } = query
  const update = useUpdateMedicine()
  const toggle = useUpdateMedicine()
  const receive = useReceiveStock()
  const correct = useCorrectStock()
  const writeOff = useWriteOffStock()
  const [dialog, setDialog] = useState(null) // { type, batch?, requestKey? } | null
  const [notice, setNotice] = useState('')
  const { can } = useAuth()
  const people = useWitnesses()
  const moreFields = useWitnessFields()

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, batches, movements } = medicine
  const batch = dialog?.batch
  const batchId = batch?.id
  const expected = batch?.quantity
  const requestKey = dialog?.requestKey

  const open = (next) => {
    for (const mutation of [update, receive, correct, writeOff]) mutation.reset()
    setNotice('')
    setDialog(next)
  }
  const common = {
    onClose: () => setDialog(null),
    onSaved: ({ message }) => {
      setDialog(null)
      setNotice(message)
    },
  }

  const batchColumns = [
    { label: 'Batch', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.batchNo}</Typography> },
    {
      label: 'Expires',
      nowrap: true,
      render: (row) => <Typography color={row.isExpired ? 'error' : undefined}>{row.isExpired && 'Expired '}{formatDay(row.expiresOn)}</Typography>,
    },
    {
      label: 'In stock',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 700 }}>{row.quantity}</Typography>
          {row.held > 0 && <Link component={RouterLink} to={ROUTES.WRITE_OFFS} variant="body2">{row.held} put aside</Link>}
        </>
      ),
    },
    { label: 'Cost', nowrap: true, render: (row) => formatMoney(row.unitCost) },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          {can('pharmacy:dispense') && <Button size="small" color="inherit" component={RouterLink} to={batchPatientsPath(row.id)}>Who got it</Button>}
          <Button size="small" variant="outlined" onClick={() => open({ type: 'correct', batch: row })}>Correct count</Button>
          <Button size="small" color="error" disabled={row.held === row.quantity} onClick={() => open({ type: 'write-off', batch: row, requestKey: newRequestKey() })}>Write off</Button>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title={fullName(medicine)}
        description={[
          MEDICINE_FORMS[medicine.form],
          `${formatMoney(medicine.price)}${medicine.pricePrinted ? ', printed on the pack' : ', before tax'}`,
          SALE_RULES[medicine.saleRule],
          medicine.contains && `contains ${medicine.contains}`,
          medicine.isHighAlert && 'high alert: two people check each dose',
          medicine.isTimeCritical && 'time-critical: late after half an hour',
        ].filter(Boolean).join(' · ')}
        action={
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button color="inherit" onClick={() => toggle.mutate({ id, isActive: !medicine.isActive })} loading={toggle.isPending}>
              {medicine.isActive ? 'Turn off' : 'Turn on'}
            </Button>
            {medicine.saleRule === 'CONTROLLED' && <Button variant="outlined" color="inherit" component={RouterLink} to={registerPath(id)}>Register</Button>}
            <Button variant="outlined" color="inherit" onClick={() => open({ type: 'edit' })}>Edit</Button>
            <Button variant="contained" startIcon={<AddOutlined />} onClick={() => open({ type: 'receive', requestKey: newRequestKey() })}>Add stock</Button>
          </Box>
        }
      />
      {!medicine.isActive && <Alert severity="info" sx={{ mb: 2 }}>Turned off: it can't be prescribed from the list or given out.</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }}>{toggle.error.message}</Alert>}

      <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>{medicine.available} in stock</Typography>
      <DataTable query={{ ...query, data: batches }} columns={batchColumns} empty="Nothing in stock." />

      <Typography variant="h3" component="h2" sx={{ mt: 4, mb: 1.5 }}>Latest changes</Typography>
      <DataTable query={{ ...query, data: movements }} columns={movementColumns} empty="No changes yet." />

      {dialog?.type === 'edit' && (
        <FormDialog title={`Edit ${fullName(medicine)}`} fields={MEDICINE_FIELDS} initialValues={medicine} mutation={update} toPayload={(values) => ({ id, ...toMedicinePayload(values) })} submitLabel="Save changes" {...common} />
      )}
      {dialog?.type === 'receive' && (
        <FormDialog title={`Add ${fullName(medicine)}`} text="For stock without an invoice, such as what was here at the start. Enter a supplier’s delivery under Purchases." fields={DELIVERY_FIELDS} mutation={receive} toPayload={(values) => ({ medicineId: id, requestKey, ...values })} submitLabel="Add to stock" {...common} />
      )}
      {dialog?.type === 'correct' && batch && (
        <FormDialog title={`Correct batch ${batch.batchNo}`} text={`The system has ${batch.quantity}.`} fields={CORRECTION_FIELDS} mutation={correct} toPayload={(values) => ({ batchId, expected, ...values, ...toWitness(values) })} moreFields={moreFields} submitLabel="Correct count" {...common} />
      )}
      {dialog?.type === 'write-off' && batch && (
        <FormDialog title={`Write off from batch ${batch.batchNo}`} text="They are put aside at once and not given out any more. They leave the stock when a colleague approves it." fields={writeOffFields(people)} initialValues={{ kind: batch.isExpired ? 'EXPIRED' : '', quantity: batch.isExpired ? batch.quantity - batch.held : '', reason: batch.isExpired ? 'Past its date' : '', witnessId: LATER }} mutation={writeOff} toPayload={({ witnessId, witnessPassword, ...values }) => ({ batchId, requestKey, ...values, ...toWitness({ witnessId, witnessPassword }) })} submitLabel="Write off" {...common} />
      )}
    </Box>
  )
}

export default MedicinePage
