import { useState } from 'react'
import { Link as RouterLink, Navigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import SearchPicker from '../../components/common/SearchPicker.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import LineRow from '../../components/purchasing/LineRow.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { DELIVERY_LINE_FIELDS, INVOICE_FIELDS } from '../../constants/purchasing.js'
import { deliveryPath, ROUTES } from '../../constants/routes.js'
import { costOf, newRequestKey } from '../../helper/billMath.js'
import { hasHalfDate } from '../../helper/halfDate.js'
import { useSuppliers } from '../../hooks/usePurchasing.js'
import { useStoreItems, useTakeStoreDelivery } from '../../hooks/useStore.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const newLine = (item) => ({ key: newRequestKey(), item, batchNo: '', expiresOn: '', quantity: '', freeQuantity: '', unitCost: '' })

function problemIn(lines, supplier) {
  if (!supplier) return 'Choose a supplier.'
  if (!lines.length) return 'Add at least one item.'
  const bad = lines.find((line) => !(Number(line.quantity) > 0 || Number(line.freeQuantity) > 0))
  return bad ? `${bad.item.name}: enter how many came.` : ''
}

/** What a supplier brought for the general store. It is owed and paid like a delivery of medicines. */
function StoreDeliveryPage() {
  const [supplier, setSupplier] = useState(null)
  const [lines, setLines] = useState([])
  const [invoice, setInvoice] = useState({ invoiceNo: '', invoicedOn: '', discount: '', tax: '' })
  const [problem, setProblem] = useState('')
  const [requestKey] = useState(newRequestKey)
  const take = useTakeStoreDelivery()

  const total = lines.reduce((sum, line) => sum + costOf(line), 0) - (Number(invoice.discount) || 0) + (Number(invoice.tax) || 0)
  const change = (key, name, value) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)))
  const splitBatch = (line) => setLines((current) => current.flatMap((other) => (other === line ? [other, { ...newLine(line.item), unitCost: line.unitCost }] : [other])))

  const handleSubmit = () => {
    if (hasHalfDate()) return
    const found = problemIn(lines, supplier)
    setProblem(found)
    if (found) return
    take.mutate({
      supplierId: supplier?.id,
      ...invoice,
      requestKey,
      lines: lines.map(({ item, batchNo, expiresOn, quantity, freeQuantity, unitCost }) => ({
        itemId: item.id,
        batchNo,
        expiresOn,
        quantity: Number(quantity) || 0,
        freeQuantity: Number(freeQuantity) || 0,
        unitCost: Number(unitCost) || 0,
      })),
    })
  }

  // Not from the mutation: the guard below would still see unsaved changes and stop it.
  if (take.isSuccess) return <Navigate to={deliveryPath(take.data.delivery.id)} replace />

  return (
    <>
      <UnsavedGuard hasChanges={lines.length > 0} />
      <PageHeader title="Add delivery to the store" description="Enter what is in the box and on the invoice. Batch and expiry only if it has them." />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
        <Panel title="Goods" action={<Button component={RouterLink} to={ROUTES.STORE}>Something new? Add it to the store first</Button>}>
          <Box sx={{ maxWidth: 520, mb: lines.length ? 2 : 0 }}>
            <SearchPicker key={lines.length} label="Add an item" size="small" value={null} onChange={(item) => item && setLines((current) => [...current, newLine(item)])} useSearch={useStoreItems} params={{ list: 'ALL' }} getNote={(row) => `${row.usable} in the store (${row.unit})`} />
          </Box>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {lines.map((line) => (
              <LineRow
                key={line.key}
                title={line.item.name}
                note={`Counted in: ${line.item.unit}`}
                action={<Button size="small" color="inherit" sx={{ ml: -1 }} onClick={() => splitBatch(line)}>Another batch</Button>}
                fields={DELIVERY_LINE_FIELDS}
                values={line}
                onChange={(name, value) => change(line.key, name, value)}
                amount={costOf(line)}
                onRemove={() => setLines((current) => current.filter((other) => other !== line))}
              />
            ))}
          </Box>
        </Panel>
        <Columns
          side={
            <Panel title="Invoice total">
              <Typography sx={{ fontSize: '1.75rem', fontWeight: 700 }}>{formatMoney(total)}</Typography>
              <Typography variant="body2" color="textSecondary" sx={{ pb: 2, mb: 2, borderBottom: `1px solid ${tokens.line}` }}>Check it against the paper. This is what will be owed.</Typography>
              <ActionRow>
                {(problem || take.isError) && <Alert severity="error">{problem || take.error.message}</Alert>}
                <Button variant="contained" size="large" loading={take.isPending} onClick={handleSubmit}>Add to the store</Button>
              </ActionRow>
            </Panel>
          }
        >
          <Panel title="Invoice">
            <Box sx={{ mb: 2.5 }}>
              <SearchPicker label="Supplier" required value={supplier} onChange={setSupplier} useSearch={useSuppliers} params={{ active: true }} getNote={(row) => row.phone} />
            </Box>
            <FormFieldGrid fields={INVOICE_FIELDS} values={invoice} onChange={(name, value) => setInvoice((current) => ({ ...current, [name]: value }))} disabled={take.isPending} />
          </Panel>
        </Columns>
      </Box>
    </>
  )
}

export default StoreDeliveryPage
