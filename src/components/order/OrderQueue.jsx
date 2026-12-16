import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../common/DataTable.jsx'
import PageHeader from '../common/PageHeader.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { describeBed } from '../../constants/admission.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/**
 * The orders of the lab or of radiology, by where they stand. `useOrders` reads them,
 * `statuses` names each stage, `worksHere` is for the people who do the work: they
 * start at what waits for them and see names, the desk starts at what is to be paid.
 * `itemsLabel` heads the column that `describe(row)` fills; `onNew` starts an order.
 */
function OrderQueue({ title, newLabel, onNew, useOrders, statuses, worksHere, itemsLabel, describe, searchLabel, toPath }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [text, setText] = useState(searchParams.get('search') ?? '')
  const search = useDebouncedValue(text.trim())
  const status = searchParams.get('status') ?? (worksHere ? 'WAITING' : 'UNPAID')
  const page = Number(searchParams.get('page')) || 1
  const query = useOrders({ page, status, ...(search && { search }) }, { live: status !== 'DONE' && status !== 'CANCELLED' })
  const counts = query.data?.counts ?? {}
  const setFilter = (change) => setSearchParams({ status, page: '1', ...(search && { search }), ...change }, { replace: true })

  const columns = [
    { label: 'Ordered', nowrap: true, render: (row) => (hospitalDay(row.createdAt) === hospitalDay() ? formatTime(row.createdAt) : formatDay(row.createdAt)) },
    {
      label: 'Patient',
      render: (row) => (
        <>
          <Typography component="div" sx={{ fontWeight: 600 }}>
            {row.patient.name} {row.isUrgent && <Chip size="small" color="error" label="Urgent" />}
          </Typography>
          <Typography variant="body2" color="textSecondary">No. {row.patient.patientNo}</Typography>
          {row.stay && <Typography variant="body2">{describeBed(row.stay)}</Typography>}
        </>
      ),
    },
    { label: itemsLabel, render: describe },
    { label: 'Ordered by', render: (row) => row.orderedBy },
    ...(worksHere ? [] : [{ label: 'To pay', nowrap: true, render: (row) => (row.amountDue ? formatMoney(row.amountDue) : '—') }]),
    { label: 'Status', render: (row) => <StatusChip status={row.status} meta={statuses} /> },
    {
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Button size="small" variant="outlined" component={RouterLink} to={toPath(row.id)}>
          Open
        </Button>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title={title}
        action={
          onNew && (
            <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={onNew}>
              {newLabel}
            </Button>
          )
        }
      />
      <DataTable
        query={query}
        columns={columns}
        empty="No orders here."
        onPageChange={(next) => setFilter({ page: String(next) })}
        toolbar={
          <>
            <TextField
              label={searchLabel}
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                if (page > 1) setFilter({ page: '1' })
              }}
              sx={{ m: 2, width: 300, maxWidth: 'calc(100% - 32px)' }}
            />
            <Tabs value={status} onChange={(event, next) => setFilter({ status: next })} variant="scrollable" allowScrollButtonsMobile sx={{ px: 1 }}>
              {Object.entries(statuses).map(([key, { label }]) => (
                <Tab key={key} value={key} label={`${label} (${counts[key] ?? 0})`} />
              ))}
            </Tabs>
          </>
        }
      />
    </Box>
  )
}

export default OrderQueue
