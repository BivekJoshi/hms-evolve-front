import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import SearchPicker from '../../components/common/SearchPicker.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import MedicinePicker from '../../components/pharmacy/MedicinePicker.jsx'
import LineRow from '../../components/purchasing/LineRow.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { fullName } from '../../constants/pharmacy.js'
import { deliveryPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { usePurchase, useSuppliers, useTakeDelivery } from '../../hooks/usePurchasing.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const FIELDS = [
  { name: 'batchNo', label: 'Batch', type: 'text', width: 120 },
  { name: 'expiresOn', label: 'Expires', type: 'date', width: 150 },
  { name: 'quantity', label: 'Quantity', width: 95 },
  { name: 'freeQuantity', label: 'Free', width: 75 },
  { name: 'unitCost', label: 'Price for one', step: 0.01, width: 115 },
]

const INVOICE_FIELDS = [
  { name: 'invoiceNo', label: 'Invoice number' },
  { name: 'invoicedOn', label: 'Invoice date', type: 'date' },
  { name: 'discount', label: 'Discount (NPR)', type: 'number', min: 0, step: 0.01 },
  { name: 'tax', label: 'VAT (NPR)', type: 'number', min: 0, step: 0.01 },
]

const amountOf = (line) => (Number(line.quantity) || 0) * (Number(line.unitCost) || 0)
const newLine = (medicine, more) => ({ key: newRequestKey(), medicine, batchNo: '', expiresOn: '', quantity: '', freeQuantity: '', unitCost: '', ...more })

/** What is still missing from an order, ready to be filled in from the box. */
const missingFrom = (order) =>
  order.lines.filter((line) => line.received < line.quantity).map((line) => newLine(line.medicine, { purchaseLineId: line.id, missing: line.quantity - line.received, quantity: String(line.quantity - line.received), unitCost: String(line.unitCost) }))

function problemIn(lines, supplier) {
  if (!supplier) return 'Choose a supplier.'
  if (!lines.length) return 'Add at least one medicine.'
  const bad = lines.find((line) => !line.batchNo.trim() || !line.expiresOn || !(Number(line.quantity) > 0 || Number(line.freeQuantity) > 0))
  return bad ? `${fullName(bad.medicine)}: enter the batch, the expiry date and how many came.` : ''
}

function DeliveryForm({ order }) {
  const [supplier, setSupplier] = useState(order?.supplier ?? null)
  const [lines, setLines] = useState(() => (order ? missingFrom(order) : []))
  const [invoice, setInvoice] = useState({ invoiceNo: '', invoicedOn: '', discount: '', tax: '' })
  const [overReason, setOverReason] = useState('')
  const [problem, setProblem] = useState('')
  const [requestKey] = useState(newRequestKey)
  const take = useTakeDelivery()
  const asksWhy = take.error?.code === 'MORE_THAN_ORDERED'

  const subtotal = lines.reduce((sum, line) => sum + amountOf(line), 0)
  const total = subtotal - (Number(invoice.discount) || 0) + (Number(invoice.tax) || 0)
  const change = (key, name, value) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)))
  const splitBatch = (line) =>
    setLines((current) => current.flatMap((item) => (item === line ? [item, newLine(line.medicine, { purchaseLineId: line.purchaseLineId, unitCost: line.unitCost })] : [item])))

  const handleSubmit = () => {
    const found = problemIn(lines, supplier)
    setProblem(found)
    if (found) return
    const body = {
      ...(order ? { orderId: order.id } : { supplierId: supplier.id }),
      ...invoice,
      overReason,
      requestKey,
      lines: lines.map(({ medicine, purchaseLineId, batchNo, expiresOn, quantity, freeQuantity, unitCost }) => ({
        ...(order ? { purchaseLineId } : { medicineId: medicine.id }),
        batchNo,
        expiresOn,
        quantity: Number(quantity) || 0,
        freeQuantity: Number(freeQuantity) || 0,
        unitCost: Number(unitCost) || 0,
      })),
    }
    take.mutate(body)
  }

  // Not from the mutation: the guard below would still see unsaved changes and stop it.
  if (take.isSuccess) return <Navigate to={deliveryPath(take.data.delivery.id)} replace />

  return (
    <>
      <UnsavedGuard hasChanges={lines.some((line) => line.batchNo || line.expiresOn)} />
      <PageHeader title={order ? `Delivery for order ${order.orderNo}` : 'Add delivery'} description="Enter what is in the box and on the invoice, not what was ordered." />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
        <Panel title="Medicines">
          {!order && (
            <Box sx={{ maxWidth: 520, mb: lines.length ? 2 : 0 }}>
              <MedicinePicker key={lines.length} forOrdering value={null} label="Add a medicine" onChange={(medicine) => medicine && setLines((current) => [...current, newLine(medicine)])} />
            </Box>
          )}
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {lines.map((line) => (
              <LineRow
                key={line.key}
                title={fullName(line.medicine)}
                note={line.missing && `${line.missing} still to come`}
                action={<Button size="small" color="inherit" sx={{ ml: -1 }} onClick={() => splitBatch(line)}>Another batch</Button>}
                fields={FIELDS}
                values={line}
                onChange={(name, value) => change(line.key, name, value)}
                amount={amountOf(line)}
                onRemove={() => setLines((current) => current.filter((item) => item !== line))}
              />
            ))}
          </Box>
        </Panel>
        <Columns
          side={
            <Panel title="Invoice total">
              <Typography sx={{ fontSize: '1.75rem', fontWeight: 700 }}>{formatMoney(total)}</Typography>
              <Typography variant="body2" color="textSecondary" sx={{ pb: 2, mb: 2, borderBottom: `1px solid ${tokens.line}` }}>Check it against the paper. This is what will be owed.</Typography>
              {asksWhy && <TextField label="Why more came than was ordered" required fullWidth value={overReason} onChange={(event) => setOverReason(event.target.value)} sx={{ mb: 2 }} />}
              <ActionRow>
                {(problem || take.isError) && <Alert severity={asksWhy && !problem ? 'warning' : 'error'}>{problem || take.error.message}</Alert>}
                <Button variant="contained" size="large" loading={take.isPending} onClick={handleSubmit}>Add to stock</Button>
              </ActionRow>
            </Panel>
          }
        >
          <Panel title="Invoice">
            {order ? (
              <Typography sx={{ mb: 2.5 }}>From <strong>{order.supplier.name}</strong></Typography>
            ) : (
              <Box sx={{ mb: 2.5 }}>
                <SearchPicker label="Supplier" required value={supplier} onChange={setSupplier} useSearch={useSuppliers} params={{ active: true }} getNote={(row) => row.phone} />
              </Box>
            )}
            <FormFieldGrid fields={INVOICE_FIELDS} values={invoice} onChange={(name, value) => setInvoice((current) => ({ ...current, [name]: value }))} disabled={take.isPending} />
          </Panel>
        </Columns>
      </Box>
    </>
  )
}

/** Take a delivery into stock, for an order (`?order=`) or without one. */
function NewDeliveryPage() {
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('order')
  const { data: order, isLoading, error } = usePurchase(orderId)

  if (isLoading) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  if (order && order.status !== 'ORDERED' && order.status !== 'PART_RECEIVED') return <Alert severity="info">Order {order.orderNo} is finished. Nothing more is expected for it.</Alert>
  return <DeliveryForm key={orderId} order={order} />
}

export default NewDeliveryPage
