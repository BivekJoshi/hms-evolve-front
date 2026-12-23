import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { ROUTES, storeItemPath } from '../../constants/routes.js'
import { STOCK_ALERTS, stockAlertsOf, STORE_CATEGORIES, STORE_ITEM_FIELDS, STORE_LISTS } from '../../constants/store.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useSaveStoreItem, useStoreItems } from '../../hooks/useStore.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

const EMPTY = {
  ALL: 'Nothing in the store yet. Add what the hospital keeps, such as gloves, linen or paper.',
  LOW: 'Nothing is running low.',
  EXPIRING: 'Nothing expires within three months.',
  OFF: 'Nothing was turned off.',
}

const columns = [
  {
    label: 'Item',
    render: (row) => (
      <>
        <Link component={RouterLink} to={storeItemPath(row.id)} sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{row.name}</Link>
        <Typography variant="body2" color="textSecondary">{[STORE_CATEGORIES[row.category], row.place].filter(Boolean).join(' · ')}</Typography>
      </>
    ),
  },
  {
    label: 'In the store',
    align: 'right',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{row.usable}</Typography>
        <Typography variant="body2" color="textSecondary">{row.unit}</Typography>
      </>
    ),
  },
  { label: 'Keep at least', align: 'right', wide: true, render: (row) => row.lowAt || '—' },
  { label: 'Next to expire', wide: true, nowrap: true, render: (row) => (row.soonest ? formatDay(row.soonest) : '—') },
  { label: 'Worth', align: 'right', wide: true, nowrap: true, render: (row) => formatMoney(row.value) },
  {
    label: 'Status',
    render: (row) => {
      const alerts = row.isActive ? stockAlertsOf(row) : []
      return alerts.length ? <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{alerts.map((key) => <StatusChip key={key} status={key} meta={STOCK_ALERTS} />)}</Box> : '—'
    },
  },
]

/** The general store: gloves, linen, paper and the like. Medicines have pages of their own. */
function StorePage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const tab = Object.hasOwn(STORE_LISTS, asked ?? '') ? asked : 'ALL'
  const [text, setText] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useStoreItems({ list: tab, page, ...(search && { search }), ...(category && { category }) })
  const dialogs = useFormDialog({ save: useSaveStoreItem() })
  const counts = query.data?.counts ?? {}
  const canManage = can('store:manage')

  const add = () => dialogs.open('save', { title: 'Add to the store', fields: STORE_ITEM_FIELDS, submitLabel: 'Add', onSaved: ({ item }) => navigate(storeItemPath(item.id)) })

  return (
    <Box>
      <PageHeader
        title="General store"
        description="Things that are not medicines: how much there is, where it lies and what runs out."
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button color="inherit" size="large" component={RouterLink} to={ROUTES.STORE_REQUESTS}>Requests</Button>
            {canManage && <Button variant="outlined" size="large" component={RouterLink} to={ROUTES.STORE_COUNT}>Count</Button>}
            {canManage && <Button variant="outlined" size="large" component={RouterLink} to={ROUTES.STORE_DELIVERY}>Add delivery</Button>}
            {canManage && <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={add}>Add item</Button>}
          </Box>
        }
      />
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setSearchParams(next === 'ALL' ? {} : { list: next }, { replace: true })
          setPage(1)
        }}
        variant="scrollable"
        sx={{ mb: 2.5 }}
      >
        {Object.entries(STORE_LISTS).map(([key, label]) => (
          <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />
        ))}
      </Tabs>
      <DataTable
        query={query}
        columns={columns}
        empty={search || category ? 'Nothing matches this search.' : EMPTY[query.data?.list ?? tab]}
        onPageChange={setPage}
        toolbar={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, p: 2 }}>
            <TextField
              label="Search"
              placeholder="Name or place"
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setPage(1)
              }}
              sx={{ flex: { xs: '1 1 100%', sm: '0 1 320px' } }}
            />
            <TextField
              select
              label="Category"
              size="small"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                setPage(1)
              }}
              sx={{ flex: { xs: '1 1 100%', sm: '0 0 220px' } }}
            >
              <MenuItem value="">All</MenuItem>
              {Object.entries(STORE_CATEGORIES).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
          </Box>
        }
      />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default StorePage
