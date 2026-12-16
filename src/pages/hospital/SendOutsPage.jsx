import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { SEND_OUT_STATUS } from '../../constants/labSafety.js'
import { labOrderPath } from '../../constants/routes.js'
import { useSendOuts } from '../../hooks/useLabSafety.js'
import { formatDay, formatMoment } from '../../utils/hospitalTime.js'

/** Everything that is at another laboratory, the longest awaited first. Results are entered on the order. */
function SendOutsPage() {
  const [tab, setTab] = useState('SENT')
  const [page, setPage] = useState(1)
  const query = useSendOuts({ list: tab, page })
  const list = query.data?.list ?? tab

  const columns = [
    { label: 'Patient', render: (row) => <><Link component={RouterLink} to={labOrderPath(row.orderId)} sx={{ fontWeight: 600 }}>{row.patient.name}</Link><Typography variant="body2" color="textSecondary">No. {row.patient.patientNo}</Typography></> },
    { label: 'Tests', render: (row) => row.tests.map((test) => test.name).join(', ') },
    { label: 'Laboratory', render: (row) => <>{row.lab.name}{row.lab.phone && <Typography variant="body2"><Link href={`tel:${row.lab.phone}`} underline="hover">{row.lab.phone}</Link></Typography>}</> },
    { label: 'Sent', render: (row) => <>{formatMoment(row.createdAt)}<Typography variant="body2" color="textSecondary">{[row.carrier, row.reference].filter(Boolean).join(', ') || row.sentBy}</Typography></> },
    list === 'SENT'
      ? { label: 'Expected', nowrap: true, render: (row) => (row.expectedOn ? <Typography sx={row.isLate ? { color: 'error.main', fontWeight: 600 } : undefined}>{formatDay(row.expectedOn)}{row.isLate && ', late'}</Typography> : '—') }
      : { label: list === 'BACK' ? 'Back' : 'Cancelled', render: (row) => <>{formatMoment(row.closedAt)}{row.cancelReason && <Typography variant="body2" color="textSecondary">{row.cancelReason}</Typography>}</> },
  ]

  return (
    <Box>
      <PageHeader title="Sent to other labs" description="Open an order to send some of its tests, or to enter what came back." />
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setTab(next)
          setPage(1)
        }}
        sx={{ mb: 2.5 }}
      >
        {Object.entries(SEND_OUT_STATUS).map(([key, { label }]) => <Tab key={key} value={key} label={label} />)}
      </Tabs>
      <DataTable query={query} columns={columns} empty={list === 'SENT' ? 'Nothing is away.' : 'None yet.'} onPageChange={setPage} />
    </Box>
  )
}

export default SendOutsPage
