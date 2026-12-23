import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import PurchaseSheet from '../../components/purchasing/PurchaseSheet.jsx'
import { fullName } from '../../constants/pharmacy.js'
import { CLOSE_ORDER_FIELDS, PURCHASE_STATUS } from '../../constants/purchasing.js'
import { deliveryPath, newDeliveryPath, supplierPath } from '../../constants/routes.js'
import { costOf } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useClosePurchase, usePurchase } from '../../hooks/usePurchasing.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney, formatUnitCost } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Medicine', render: (row) => <Typography sx={{ fontWeight: 600 }}>{fullName(row.medicine)}</Typography> },
  { label: 'Ordered', align: 'right', render: (row) => row.quantity },
  { label: 'Received', align: 'right', render: (row) => <Typography sx={{ fontWeight: 600, color: row.received < row.quantity ? tokens.amberInk : 'primary.main' }}>{row.received}</Typography> },
  { label: 'Price', align: 'right', nowrap: true, render: (row) => formatUnitCost(row.unitCost) },
  { label: 'Amount', align: 'right', nowrap: true, render: (row) => formatMoney(costOf(row)) },
]

/** One order: what has come, what is still missing, and taking a delivery for it. */
function PurchasePage() {
  const { purchaseId } = useParams()
  const { can } = useAuth()
  const query = usePurchase(purchaseId)
  const { data: order, isPending, error } = query
  const dialogs = useFormDialog({ close: useClosePurchase() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, status, supplier, lines, deliveries } = order
  const isOpen = status === 'ORDERED' || status === 'PART_RECEIVED'
  const cancels = status === 'ORDERED'

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          name={`Order ${order.orderNo}`}
          status={<StatusChip status={status} meta={PURCHASE_STATUS} />}
          facts={[['Supplier', <Link key="supplier" component={RouterLink} to={supplierPath(supplier.id)}>{supplier.name}</Link>], ['Phone', supplier.phone], ['Ordered', formatDay(order.createdAt)], ['By', order.createdBy], ['Note', order.note]]}
          action={<Button variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print order</Button>}
        />
        {order.closeReason && <Alert severity="info" sx={{ mb: 2.5 }}>{status === 'CANCELLED' ? 'Cancelled' : 'Closed'} by {order.closedBy}: {order.closeReason}</Alert>}
        <Columns
          side={
            <>
              <Panel title="Total">
                <Typography sx={{ fontSize: '1.75rem', fontWeight: 700 }}>{formatMoney(order.total)}</Typography>
                <Typography variant="body2" color="textSecondary">At the prices on the order</Typography>
                {isOpen && can('purchase:manage') && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                    <Button variant="contained" component={RouterLink} to={newDeliveryPath(id)}>Take delivery</Button>
                    <Button
                      color="error"
                      onClick={() =>
                        dialogs.open('close', {
                          title: cancels ? `Cancel order ${order.orderNo}?` : `Close order ${order.orderNo}?`,
                          text: cancels ? 'Nothing has come for it yet.' : 'What is still missing will no longer be expected.',
                          fields: CLOSE_ORDER_FIELDS,
                          toPayload: (values) => ({ id, ...values }),
                          submitLabel: cancels ? 'Cancel order' : 'Close order',
                        })
                      }
                    >
                      {cancels ? 'Cancel order' : 'Close order'}
                    </Button>
                  </Box>
                )}
              </Panel>
              <Panel title="Deliveries">
                {deliveries.length === 0 && <Typography color="textSecondary">None yet.</Typography>}
                {deliveries.map((delivery) => (
                  <Box key={delivery.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
                    <Box>
                      <Link component={RouterLink} to={deliveryPath(delivery.id)} sx={{ fontWeight: 600 }}>Delivery {delivery.deliveryNo}</Link>
                      <Typography variant="body2" color="textSecondary">{[formatDay(delivery.createdAt), delivery.invoiceNo && `Invoice ${delivery.invoiceNo}`].filter(Boolean).join(' · ')}</Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 600 }}>{formatMoney(delivery.total)}</Typography>
                  </Box>
                ))}
              </Panel>
            </>
          }
        >
          <DataTable query={{ ...query, data: lines }} columns={columns} empty="" />
        </Columns>
      </Box>
      <PurchaseSheet order={order} />
      <FormDialogs {...dialogs} />
    </>
  )
}

export default PurchasePage
