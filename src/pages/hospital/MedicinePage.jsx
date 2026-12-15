import { useState } from 'react'
import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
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
  WRITE_OFF_FIELDS,
} from '../../constants/pharmacy.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useCorrectStock, useMedicine, useReceiveStock, useUpdateMedicine, useWriteOffStock } from '../../hooks/usePharmacy.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

const movementColumns = [
  { label: 'When', nowrap: true, render: (row) => `${formatDay(row.createdAt)}, ${formatTime(row.createdAt)}` },
  { label: 'What', render: (row) => [STOCK_CHANGES[row.change], row.reason].filter(Boolean).join(': ') },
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
    { label: 'In stock', render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.quantity}</Typography> },
    { label: 'Cost', nowrap: true, render: (row) => formatMoney(row.unitCost) },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => open({ type: 'correct', batch: row })}>Correct count</Button>
          <Button size="small" color="error" onClick={() => open({ type: 'write-off', batch: row })}>Write off</Button>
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
        ].join(' · ')}
        action={
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button color="inherit" onClick={() => toggle.mutate({ id, isActive: !medicine.isActive })} loading={toggle.isPending}>
              {medicine.isActive ? 'Turn off' : 'Turn on'}
            </Button>
            <Button variant="outlined" color="inherit" onClick={() => open({ type: 'edit' })}>Edit</Button>
            <Button variant="contained" startIcon={<AddOutlined />} onClick={() => open({ type: 'receive', requestKey: newRequestKey() })}>Add delivery</Button>
          </Box>
        }
      />
      {!medicine.isActive && <Alert severity="info" sx={{ mb: 2 }}>Turned off: it can't be prescribed from the list or given out.</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }}>{toggle.error.message}</Alert>}

      <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>{medicine.available} in stock</Typography>
      <DataTable query={{ ...query, data: batches }} columns={batchColumns} empty="Nothing in stock. Add a delivery." />

      <Typography variant="h3" component="h2" sx={{ mt: 4, mb: 1.5 }}>Latest changes</Typography>
      <DataTable query={{ ...query, data: movements }} columns={movementColumns} empty="No changes yet." />

      {dialog?.type === 'edit' && (
        <FormDialog title={`Edit ${fullName(medicine)}`} fields={MEDICINE_FIELDS} initialValues={medicine} mutation={update} toPayload={(values) => ({ id, ...toMedicinePayload(values) })} submitLabel="Save changes" {...common} />
      )}
      {dialog?.type === 'receive' && (
        <FormDialog title={`Delivery of ${fullName(medicine)}`} fields={DELIVERY_FIELDS} mutation={receive} toPayload={(values) => ({ medicineId: id, requestKey, ...values })} submitLabel="Add to stock" {...common} />
      )}
      {dialog?.type === 'correct' && batch && (
        <FormDialog title={`Correct batch ${batch.batchNo}`} text={`The system has ${batch.quantity}.`} fields={CORRECTION_FIELDS} mutation={correct} toPayload={(values) => ({ batchId, expected, ...values })} submitLabel="Correct count" {...common} />
      )}
      {dialog?.type === 'write-off' && batch && (
        <FormDialog title={`Write off from batch ${batch.batchNo}`} text={`The system has ${batch.quantity}.`} fields={WRITE_OFF_FIELDS} initialValues={{ quantity: batch.isExpired ? batch.quantity : '', reason: batch.isExpired ? 'Expired' : '' }} mutation={writeOff} toPayload={(values) => ({ batchId, ...values })} submitLabel="Write off" {...common} />
      )}
    </Box>
  )
}

export default MedicinePage
