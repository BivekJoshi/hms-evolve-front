import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import ListTabs from '../../components/common/ListTabs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import IncidentFigures from '../../components/incident/IncidentFigures.jsx'
import { HARM, INCIDENT_KINDS, INCIDENT_LISTS } from '../../constants/incident.js'
import { incidentPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useIncidents } from '../../hooks/useIncidents.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const ASKED_LISTS = { LOOKING: INCIDENT_LISTS.LOOKING, CLOSED: INCIDENT_LISTS.CLOSED }
const ALL_LISTS = { ...INCIDENT_LISTS, FIGURES: { label: 'By kind and month' } }

const columns = [
  { label: 'Incident', render: (row) => <><Link component={RouterLink} to={incidentPath(row.id)} sx={{ fontWeight: 600 }}>{INCIDENT_KINDS[row.kind]}, no. {row.incidentNo}</Link><Typography variant="body2" color="textSecondary">{formatMoment(row.happenedAt)}, {row.place}</Typography></> },
  { label: 'How serious', nowrap: true, render: (row) => <StatusChip status={row.harm} meta={HARM} /> },
  { label: 'About', wide: true, render: (row) => [row.patient && `${row.patient.name}, patient ${row.patient.patientNo}`, row.staff?.name].filter(Boolean).join('; ') || '—' },
  { label: 'Reported by', wide: true, render: (row) => row.reportedBy ?? 'Without a name' },
  { label: 'Looks into it', render: (row) => row.assignee?.name ?? 'Nobody yet' },
]

/** Everything that was reported, the most serious first, and how often each kind happens. Who doesn't manage them sees what they were asked to look into. */
function IncidentsPage() {
  const { can } = useAuth()
  const lists = can('incident:manage') ? ALL_LISTS : ASKED_LISTS
  const first = can('incident:manage') ? 'NEW' : 'LOOKING'
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const list = Object.hasOwn(lists, asked ?? '') ? asked : first
  const [kind, setKind] = useState('')
  const [page, setPage] = useState(1)
  const isFigures = list === 'FIGURES'
  const query = useIncidents({ list: isFigures ? 'NEW' : list, page, ...(kind && { kind }) })

  return (
    <>
      <PageHeader title="Incidents" />
      <ListTabs
        lists={lists}
        counts={query.data?.counts}
        value={list}
        onChange={(next) => {
          setSearchParams(next === first ? {} : { list: next }, { replace: true })
          setPage(1)
        }}
      />
      {isFigures ? (
        <IncidentFigures />
      ) : (
        <DataTable
          query={query}
          columns={columns}
          empty={kind ? 'None of this kind.' : lists[list].empty}
          onPageChange={setPage}
          toolbar={
            <Box sx={{ p: 2 }}>
              <TextField
                select
                size="small"
                label="Kind"
                value={kind}
                onChange={(event) => {
                  setKind(event.target.value)
                  setPage(1)
                }}
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All</MenuItem>
                {Object.entries(INCIDENT_KINDS).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
              </TextField>
            </Box>
          }
        />
      )}
    </>
  )
}

export default IncidentsPage
