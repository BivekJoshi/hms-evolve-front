import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { fullName } from '../../constants/pharmacy.js'
import { PURCHASE_STATUS } from '../../constants/purchasing.js'
import { deliveryPath, purchasePath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDeliveries, usePurchases } from '../../hooks/usePurchasing.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

const DELIVERIES = 'DELIVERIES'

const open = (to) => <Button size="small" variant="outlined" component={RouterLink} to={to}>Open</Button>

const describeLines = (lines) => {
  const names = lines.slice(0, 3).map((line) => fullName(line.medicine)).join(', ')
  return lines.length > 3 ? `${names} and ${lines.length - 3} more` : names
}

const orderColumns = [
  { label: 'Order', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.orderNo}</Typography> },
  { label: 'Ordered', nowrap: true, render: (row) => formatDay(row.createdAt) },
  { label: 'Supplier', render: (row) => row.supplier.name },
  { label: 'Medicines', render: (row) => describeLines(row.lines) },
  { label: 'Total', align: 'right', nowrap: true, render: (row) => formatMoney(row.total) },
  { label: 'Status', render: (row) => <StatusChip status={row.status} meta={PURCHASE_STATUS} /> },
  { label: 'Actions', align: 'right', render: (row) => open(purchasePath(row.id)) },
]

const deliveryColumns = [
  { label: 'Delivery', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.deliveryNo}</Typography> },
  { label: 'Came', nowrap: true, render: (row) => formatDay(row.createdAt) },
  { label: 'Supplier', render: (row) => row.supplier.name },
  { label: 'Invoice', render: (row) => row.invoiceNo ?? '—' },
  { label: 'For', render: (row) => (row.isStore ? 'General store' : row.order ? `Order ${row.order.orderNo}` : 'Pharmacy') },
  { label: 'Total', align: 'right', nowrap: true, render: (row) => formatMoney(row.total) },
  { label: 'Actions', align: 'right', render: (row) => open(deliveryPath(row.id)) },
]

/** Orders to suppliers, and what they delivered. */
function PurchasesPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') ?? 'OPEN'
  const page = Number(searchParams.get('page')) || 1
  const showsDeliveries = status === DELIVERIES
  const orders = usePurchases({ page, status: showsDeliveries ? 'OPEN' : status })
  const deliveries = useDeliveries({ page }, { enabled: showsDeliveries })
  const counts = orders.data?.counts ?? {}
  const count = (...statuses) => statuses.reduce((sum, name) => sum + (counts[name] ?? 0), 0)

  return (
    <Box>
      <PageHeader
        title="Purchases"
        action={
          can('purchase:manage') && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              <Button variant="outlined" size="large" component={RouterLink} to={ROUTES.NEW_DELIVERY}>Add delivery</Button>
              <Button variant="contained" size="large" startIcon={<AddOutlined />} component={RouterLink} to={ROUTES.NEW_PURCHASE}>New order</Button>
            </Box>
          )
        }
      />
      <DataTable
        key={showsDeliveries ? DELIVERIES : 'ORDERS'}
        query={showsDeliveries ? deliveries : orders}
        columns={showsDeliveries ? deliveryColumns : orderColumns}
        empty={showsDeliveries ? 'No deliveries yet.' : status === 'OPEN' ? 'Nothing on its way.' : 'No orders here.'}
        onPageChange={(next) => setSearchParams({ status, page: String(next) })}
        toolbar={
          <Tabs value={status} onChange={(event, next) => setSearchParams({ status: next }, { replace: true })} variant="scrollable" allowScrollButtonsMobile sx={{ px: 1 }}>
            <Tab value="OPEN" label={`On their way (${count('ORDERED', 'PART_RECEIVED')})`} />
            <Tab value="RECEIVED" label={`Received (${count('RECEIVED')})`} />
            <Tab value="CLOSED" label={`Closed short (${count('CLOSED')})`} />
            <Tab value="CANCELLED" label={`Cancelled (${count('CANCELLED')})`} />
            <Tab value={DELIVERIES} label="Deliveries" />
          </Tabs>
        }
      />
    </Box>
  )
}

export default PurchasesPage
