import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import StatusChip from '../common/StatusChip.jsx'
import EmergencyMarks from './EmergencyMarks.jsx'
import PriorityMark from './PriorityMark.jsx'
import { OUTCOMES } from '../../constants/emergency.js'
import { emergencyPath } from '../../constants/routes.js'
import DateField from '../../form/DateField.jsx'
import { describePerson } from '../../helper/emergency.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useEnded, useOwing } from '../../hooks/useEmergency.js'
import { formatMoney } from '../../utils/format.js'
import { formatMoment, hospitalDay } from '../../utils/hospitalTime.js'

const patientColumn = {
  label: 'Patient',
  render: (visit) => (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5 }}>
        <Link component={RouterLink} to={emergencyPath(visit.id)} sx={{ fontWeight: 600 }}>{visit.patient.name}</Link>
        <EmergencyMarks visit={visit} />
      </Box>
      <Typography variant="body2" color="textSecondary">{[`No. ${visit.patient.patientNo}`, describePerson(visit)].filter(Boolean).join(', ')}</Typography>
    </>
  ),
}

/** Who still has something to pay. Nobody waits for this before they are treated. */
export function OwingList() {
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useOwing({ page, ...(search && { search }) })
  return (
    <DataTable
      query={query}
      columns={[
        patientColumn,
        { label: 'Came', wide: true, nowrap: true, render: (visit) => formatMoment(visit.arrivedAt) },
        { label: 'Now', wide: true, render: (visit) => (visit.outcome ? <StatusChip status={visit.outcome} meta={OUTCOMES} /> : 'Still here') },
        { label: 'To pay', align: 'right', nowrap: true, render: (visit) => <Typography sx={{ fontWeight: 700 }}>{formatMoney(visit.total)}</Typography> },
      ]}
      empty={search ? 'Nothing matches this search.' : 'Nobody has anything to pay.'}
      onPageChange={setPage}
      toolbar={
        <TextField
          label="Search"
          placeholder="Name, phone or patient number"
          size="small"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setPage(1)
          }}
          sx={{ m: 2, width: 320, maxWidth: 'calc(100% - 32px)' }}
        />
      }
    />
  )
}

/** Who came on one day and has left, or somebody by name on any day. */
export function EndedList() {
  const { can } = useAuth()
  const [text, setText] = useState('')
  const [day, setDay] = useState(hospitalDay)
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useEnded({ page, ...(search ? { search } : { day }) })
  return (
    <DataTable
      query={query}
      columns={[
        ...(can('vitals:record') ? [{ label: 'Urgency', wide: true, render: (visit) => <PriorityMark priority={visit.priority} /> }] : []),
        patientColumn,
        { label: 'Came', nowrap: true, wide: true, render: (visit) => formatMoment(visit.arrivedAt) },
        { label: 'Left', nowrap: true, wide: true, render: (visit) => formatMoment(visit.endedAt) },
        { label: 'Doctor', wide: true, render: (visit) => visit.doctor?.name ?? '—' },
        { label: 'How it ended', render: (visit) => <StatusChip status={visit.outcome} meta={OUTCOMES} /> },
      ]}
      empty={search ? 'Nothing matches this search.' : 'Nobody who came on this day has left yet.'}
      onPageChange={setPage}
      toolbar={
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, p: 2 }}>
          <TextField
            label="Search on all days"
            placeholder="Name, phone or patient number"
            size="small"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setPage(1)
            }}
            sx={{ width: 320, maxWidth: '100%' }}
          />
          <DateField
            label="Came on"
            size="small"
            value={day}
            disabled={Boolean(search)}
            onChange={(next) => {
              setDay(next || hospitalDay())
              setPage(1)
            }}
          />
        </Box>
      }
    />
  )
}
