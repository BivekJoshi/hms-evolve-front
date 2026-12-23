import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Link from '@mui/material/Link'
import Switch from '@mui/material/Switch'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { ROUTES, storeRequestPath } from '../../constants/routes.js'
import { REQUEST_LISTS, REQUEST_STATUS, URGENT } from '../../constants/store.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useStoreRequests } from '../../hooks/useStore.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const EMPTY = { OPEN: 'Nothing is waiting to be given out.', COMING: 'Everything given out has arrived.', CLOSED: 'Nothing yet.' }

const describeLines = (lines) => {
  const names = lines.slice(0, 3).map((line) => `${line.asked} × ${line.name}`).join(', ')
  return lines.length > 3 ? `${names} and ${lines.length - 3} more` : names
}

const columns = [
  {
    label: 'For',
    render: (row) => (
      <>
        <Link component={RouterLink} to={storeRequestPath(row.id)} sx={{ fontWeight: 600 }}>{row.place}</Link>
        <Typography variant="body2" color="textSecondary">No. {row.requestNo}, {row.askedBy.name}</Typography>
      </>
    ),
  },
  { label: 'What', render: (row) => <Typography variant="inherit" sx={{ overflowWrap: 'anywhere' }}>{describeLines(row.lines)}</Typography> },
  { label: 'Asked', nowrap: true, wide: true, render: (row) => formatMoment(row.askedAt) },
  {
    label: 'Status',
    render: (row) => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {row.isUrgent && ['ASKED', 'APPROVED'].includes(row.status) && <StatusChip status="URGENT" meta={URGENT} />}
        <StatusChip status={row.status} meta={REQUEST_STATUS} />
      </Box>
    ),
  },
]

/** What wards and departments asked the general store for. */
function StoreRequestsPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const list = Object.hasOwn(REQUEST_LISTS, asked ?? '') ? asked : 'OPEN'
  const mine = searchParams.get('mine') === 'true'
  const page = Number(searchParams.get('page')) || 1
  const query = useStoreRequests({ list, page, ...(mine && { mine }) }, { live: true })
  const counts = query.data?.counts ?? {}
  const show = (next) => setSearchParams(Object.fromEntries(Object.entries({ list, mine, ...next }).filter(([, value]) => value && value !== 'OPEN' && value !== 1)), { replace: true })

  return (
    <Box>
      <PageHeader
        title="Requests to the store"
        description="Ask for gloves, linen, paper and the like. When it comes, say so here."
        action={can('store:ask') && <Button variant="contained" size="large" startIcon={<AddOutlined />} component={RouterLink} to={ROUTES.NEW_STORE_REQUEST}>Ask for something</Button>}
      />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2.5 }}>
        <Tabs value={list} onChange={(event, next) => show({ list: next })} variant="scrollable" sx={{ minWidth: 0 }}>
          {Object.entries(REQUEST_LISTS).map(([key, label]) => (
            <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />
          ))}
        </Tabs>
        {can('store:ask') && <FormControlLabel control={<Switch checked={mine} onChange={(event) => show({ mine: event.target.checked })} />} label="Only what I asked for" />}
      </Box>
      <DataTable query={query} columns={columns} empty={EMPTY[query.data?.list ?? list]} onPageChange={(next) => show({ page: next })} />
    </Box>
  )
}

export default StoreRequestsPage
