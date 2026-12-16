import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { LETTER_STATUS, REFERRAL_LISTS, REFERRAL_STATUS } from '../../constants/record.js'
import { patientPath, ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useReferrals } from '../../hooks/useRecords.js'
import { formatDay } from '../../utils/hospitalTime.js'

const URGENCY = { true: { label: 'Urgent', color: 'error' } }

/** Referrals as work to do: a doctor's, to and from them; the front desk's, those that need an appointment. */
function ReferralsPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const lists = can('consultation:write') ? ['IN', 'OUT'] : ['BOOK']
  const [list, setList] = useState(lists[0])
  const [page, setPage] = useState(1)
  const query = useReferrals({ list, page })
  const counts = query.data?.counts ?? {}

  const columns = [
    {
      label: 'Patient',
      render: ({ patient, isUrgent }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Link component={RouterLink} to={patientPath(patient.id, list === 'BOOK' ? undefined : 'referrals')} sx={{ fontWeight: 600 }}>{patient.name}</Link>
          {isUrgent && <StatusChip status="true" meta={URGENCY} />}
        </Box>
      ),
    },
    list === 'IN' ? { label: 'From', render: (row) => row.from?.name } : { label: 'To', render: (row) => [row.to?.name ?? row.toPlace, row.to?.specialty].filter(Boolean).join(', ') },
    ...(list === 'BOOK' ? [{ label: 'Phone', nowrap: true, render: (row) => row.patient.phone ?? '—' }] : [{ label: 'Asked for', render: (row) => row.reason }]),
    { label: 'Sent', nowrap: true, render: (row) => formatDay(row.createdAt) },
    ...(list === 'BOOK' ? [] : [{ label: 'Status', nowrap: true, render: (row) => <StatusChip status={row.status} meta={row.to ? REFERRAL_STATUS : LETTER_STATUS} /> }]),
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: ({ patient, to }) =>
        list === 'BOOK' ? (
          <Button size="small" variant="contained" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { patient, doctorId: to.id } })}>Book</Button>
        ) : (
          <Button size="small" variant="outlined" component={RouterLink} to={patientPath(patient.id, 'referrals')}>Open</Button>
        ),
    },
  ]

  return (
    <Box>
      <PageHeader title="Referrals" />
      {lists.length > 1 && (
        <Tabs
          value={list}
          onChange={(event, next) => {
            setList(next)
            setPage(1)
          }}
          sx={{ mb: 2.5 }}
        >
          {lists.map((key) => (
            <Tab key={key} value={key} label={counts[key] ? `${REFERRAL_LISTS[key].label} (${counts[key]})` : REFERRAL_LISTS[key].label} />
          ))}
        </Tabs>
      )}
      <DataTable query={query} columns={columns} empty={REFERRAL_LISTS[list].empty} onPageChange={setPage} />
    </Box>
  )
}

export default ReferralsPage
