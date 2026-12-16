import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import PeriodPicker from '../../components/report/PeriodPicker.jsx'
import AuditDetails from '../../components/team/AuditDetails.jsx'
import { ROLE_LABELS } from '../../constants/roles.js'
import { AUDIT_FILTERS, AUDIT_KINDS } from '../../constants/team.js'
import { patientPath } from '../../constants/routes.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useAudit } from '../../hooks/useTeam.js'
import { formatPastDay, formatTime, hospitalDay, moveDay } from '../../utils/hospitalTime.js'

/** Who signed in, who changed what, and who opened whose record. `?patientId=` keeps it to one patient. */
function AuditPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const patientId = searchParams.get('patientId')
  const [period, setPeriod] = useState(() => ({ from: moveDay(hospitalDay(), -6), to: hospitalDay() }))
  const [kind, setKind] = useState('')
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [shown, setShown] = useState(null)
  const search = useDebouncedValue(text.trim())
  const query = useAudit({ ...period, page, ...(kind && { kind }), ...(search && { search }), ...(patientId && { patientId }) })
  const patient = patientId && query.data?.rows.find((row) => row.patient)?.patient

  const change = (set) => (value) => {
    set(value)
    setPage(1)
  }

  const columns = [
    { label: 'When', nowrap: true, render: (row) => <>{formatPastDay(row.createdAt)}<Typography variant="body2" color="textSecondary">{formatTime(row.createdAt)}</Typography></> },
    { label: 'Who', render: (row) => <><Typography sx={{ fontWeight: 600 }}>{row.user.name}</Typography><Typography variant="body2" color="textSecondary">{ROLE_LABELS[row.user.role]}</Typography></> },
    { label: 'Kind', nowrap: true, render: (row) => <StatusChip status={row.kind} meta={AUDIT_KINDS} /> },
    { label: 'What', render: (row) => row.text },
    { label: 'About', render: (row) => (row.patient ? <Link component={RouterLink} to={patientPath(row.patient.id)}>{row.patient.name}</Link> : (row.subject ?? '—')) },
    { label: 'Actions', align: 'right', render: (row) => <Button size="small" color="inherit" onClick={() => setShown(row)}>Details</Button> },
  ]

  return (
    <Box>
      <PageHeader title="Audit log" />
      <DataTable
        query={query}
        columns={columns}
        empty="Nothing in these days."
        onPageChange={setPage}
        toolbar={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, p: 2 }}>
            <PeriodPicker {...period} onChange={change(setPeriod)} />
            <TextField select size="small" label="Show" value={kind} onChange={(event) => change(setKind)(event.target.value)} sx={{ minWidth: 170 }} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
              {Object.entries(AUDIT_FILTERS).map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </TextField>
            <TextField size="small" label="Search" value={text} onChange={(event) => change(setText)(event.target.value)} sx={{ flex: '1 1 200px' }} />
            {patientId && <Chip label={patient ? `Only ${patient.name}` : 'Only one patient'} onDelete={() => setSearchParams({}, { replace: true })} />}
          </Box>
        }
      />
      {shown && <AuditDetails entry={shown} onClose={() => setShown(null)} />}
    </Box>
  )
}

export default AuditPage
