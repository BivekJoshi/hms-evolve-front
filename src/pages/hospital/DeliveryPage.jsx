import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import { SlipRows } from '../../components/common/PrintSlip.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import { fullName } from '../../constants/pharmacy.js'
import { purchasePath, storeItemPath, supplierPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDelivery } from '../../hooks/usePurchasing.js'
import { formatMoney, formatUnitCost } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Batch', render: (row) => row.batchNo ?? '—' },
  { label: 'Expires', nowrap: true, render: (row) => (row.expiresOn ? formatDay(row.expiresOn) : '—') },
  { label: 'Quantity', align: 'right', render: (row) => (row.freeQuantity ? `${row.quantity} + ${row.freeQuantity} free` : row.quantity) },
  { label: 'Price', align: 'right', nowrap: true, render: (row) => formatUnitCost(row.unitCost) },
  { label: 'Amount', align: 'right', nowrap: true, render: (row) => formatMoney(row.amount) },
]

const medicineColumns = [{ label: 'Medicine', render: (row) => <Typography sx={{ fontWeight: 600 }}>{fullName(row.medicine)}</Typography> }, ...columns]
/** Goods for the general store. Who sees no more of the store than the delivery gets no link. */
const storeColumns = (seesStore) => [
  {
    label: 'Item',
    render: ({ item }) => (
      <>
        {seesStore ? <Link component={RouterLink} to={storeItemPath(item.id)} sx={{ fontWeight: 600 }}>{item.name}</Link> : <Typography sx={{ fontWeight: 600 }}>{item.name}</Typography>}
        <Typography variant="body2" color="textSecondary">Counted in: {item.unit}</Typography>
      </>
    ),
  },
  ...columns,
]

/** One delivery as it was taken in. It can't be changed: stock is corrected on the medicine, money with a credit. */
function DeliveryPage() {
  const { deliveryId } = useParams()
  const { can } = useAuth()
  const query = useDelivery(deliveryId)
  const { data: delivery, isPending, error } = query

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { supplier, order, lines, discount, tax, total, isStore } = delivery
  return (
    <>
      <RecordHeader
        name={`Delivery ${delivery.deliveryNo}`}
        facts={[
          ['Supplier', <Link key="supplier" component={RouterLink} to={supplierPath(supplier.id)}>{supplier.name}</Link>],
          order && ['Order', <Link key="order" component={RouterLink} to={purchasePath(order.id)}>{order.orderNo}</Link>],
          isStore && ['For', 'General store'],
          ['Invoice', delivery.invoiceNo],
          ['Invoice date', delivery.invoicedOn && formatDay(delivery.invoicedOn)],
          ['Taken in', formatDay(delivery.createdAt)],
          ['By', delivery.createdBy],
        ]}
      />
      {delivery.overReason && <Alert severity="info" sx={{ mb: 2.5 }}>More came than was ordered: {delivery.overReason}</Alert>}
      <Columns
        side={
          <Panel title="Invoice">
            <SlipRows rows={[[isStore ? 'Goods' : 'Medicines', formatMoney(lines.reduce((sum, line) => sum + line.amount, 0))], discount > 0 && ['Discount', `− ${formatMoney(discount)}`], tax > 0 && ['VAT', formatMoney(tax)], ['Total', formatMoney(total), true]]} />
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>A delivery can’t be changed. Correct a wrong count on the {isStore ? 'item' : 'medicine'}’s page, and a wrong amount with a credit on the supplier’s page.</Typography>
          </Panel>
        }
      >
        <DataTable query={{ ...query, data: lines }} columns={isStore ? storeColumns(can('store:view')) : medicineColumns} empty="" />
      </Columns>
    </>
  )
}

export default DeliveryPage
