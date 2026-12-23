import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { PREGNANCY_ENDS, PREGNANCY_LISTS, sayWeek } from '../../constants/maternity.js'
import { patientPath } from '../../constants/routes.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { usePregnancies } from '../../hooks/useMaternity.js'
import { formatPastDay, hospitalDay } from '../../utils/hospitalTime.js'

const LATE = { LATE: { label: 'Missed', color: 'error' }, PAST: { label: 'Past', color: 'warning' } }

/** A day, with a mark when it has gone by. */
function Day({ day, today, status }) {
  if (!day) return '—'
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.5 }}>
      <Typography noWrap>{formatPastDay(day)}</Typography>
      {day < today && <StatusChip status={status} meta={LATE} />}
    </Box>
  )
}

/** The pregnancies followed here: who is due soon, and who missed a check-up. Each is written on the patient's page. */
function MaternityPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const tab = Object.hasOwn(PREGNANCY_LISTS, asked ?? '') ? asked : 'FOLLOWED'
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = usePregnancies({ list: tab, page, ...(search && { search }) })
  const list = query.data?.list ?? tab
  const counts = query.data?.counts ?? {}
  const today = hospitalDay()
  const isEnded = list === 'ENDED'

  const columns = [
    {
      label: 'Patient',
      render: ({ patient, risks }) => (
        <>
          <Link component={RouterLink} to={patientPath(patient.id, 'maternity')} sx={{ fontWeight: 600 }}>{patient.name}</Link>
          <Typography variant="body2" color="textSecondary">No. {patient.patientNo}</Typography>
          {risks && <Typography variant="body2" sx={{ maxWidth: 420, overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{risks}</Typography>}
        </>
      ),
    },
    { label: isEnded ? 'Lasted' : 'Now', render: (row) => [sayWeek(row.week) ?? 'Not known', row.babies > 1 && `${row.babies} babies`].filter(Boolean).join(', ') },
    { label: isEnded ? 'Was due' : 'Due', render: (row) => <Day day={row.dueOn} today={isEnded ? '' : today} status="PAST" /> },
    ...(isEnded
      ? [
          { label: 'Ended', nowrap: true, render: (row) => formatPastDay(row.endedOn) },
          { label: 'How', nowrap: true, render: (row) => <StatusChip status={row.endedAs} meta={PREGNANCY_ENDS} /> },
        ]
      : [
          { label: 'Last check-up', wide: true, nowrap: true, render: (row) => (row.lastCheckAt ? formatPastDay(row.lastCheckAt) : 'None yet') },
          { label: 'Next check-up', render: (row) => <Day day={row.nextCheckOn} today={today} status="LATE" /> },
        ]),
    { label: 'Phone', wide: true, nowrap: true, render: ({ patient }) => patient.phone ?? '—' },
  ]

  return (
    <Box>
      <PageHeader title="Pregnancies" description="A pregnancy is started, and check-ups and births are written, on the patient’s page." />
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setSearchParams(next === 'FOLLOWED' ? {} : { list: next }, { replace: true })
          setPage(1)
        }}
        variant="scrollable"
        sx={{ mb: 2.5 }}
      >
        {Object.entries(PREGNANCY_LISTS).map(([key, { label }]) => <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />)}
      </Tabs>
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'Nobody matches this search.' : PREGNANCY_LISTS[list].empty}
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
            sx={{ m: 2, width: 360, maxWidth: 'calc(100% - 32px)' }}
          />
        }
      />
    </Box>
  )
}

export default MaternityPage
