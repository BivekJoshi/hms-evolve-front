import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AnywayButton from './AnywayButton.jsx'
import DataTable from '../common/DataTable.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import ListTabs from '../common/ListTabs.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { CANCEL_SAMPLE_FIELDS, COMPONENTS, DONOR_FIELDS, GROUP_STATE, receiveFields, REQUEST_LISTS, SAMPLE_FIELDS, UNIT_LISTS, UNIT_STATE, URGENCY } from '../../constants/blood.js'
import { BLOOD_GROUPS } from '../../constants/booking.js'
import { bloodDonorPath, bloodRequestPath, bloodUnitPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useBloodChange, useBloodList, useBloodSetup } from '../../hooks/useBlood.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoment, formatPastDay, formatPastMoment, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

/** The list, page and search of one of these tables. Which list is open stands in the address. */
function useList(lists, first) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const asked = searchParams.get('list')
  const list = lists && (Object.hasOwn(lists, asked ?? '') ? asked : first)
  const choose = (next) => {
    setSearchParams((current) => ({ view: current.get('view') ?? 'requests', list: next }), { replace: true })
    setPage(1)
  }
  const type = (next) => {
    setText(next)
    setPage(1)
  }
  return { list, choose, text, type, page, setPage, params: { page, ...(list && { list }), ...(search && { search }) }, isSearching: Boolean(search) }
}

function Toolbar({ label, view, children }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, p: 2 }}>
      <TextField label={label} size="small" value={view.text} onChange={(event) => view.type(event.target.value)} sx={{ flex: '1 1 220px', maxWidth: 360 }} />
      {children}
    </Box>
  )
}

const Small = (props) => <Typography variant="body2" color="textSecondary" {...props} />

/** What doctors asked for, the most urgent first. */
export function RequestsList() {
  const view = useList(REQUEST_LISTS, 'OPEN')
  const query = useBloodList('requests', view.params)
  const columns = [
    {
      label: 'Patient',
      render: (row) => (
        <>
          <Link component={RouterLink} to={bloodRequestPath(row.id)} sx={{ fontWeight: 600 }}>{row.patient.name}</Link>
          <Small>No. {row.patient.patientNo}{row.stay && ` · ${row.stay.wardName}, bed ${row.stay.bedName}`}</Small>
        </>
      ),
    },
    { label: 'How urgent', nowrap: true, render: (row) => <StatusChip status={row.urgency} meta={URGENCY} /> },
    { label: 'Asked for', render: (row) => <>{row.units} × {COMPONENTS[row.component]}<Small>{row.requestedBy}, {formatMoment(row.createdAt)}</Small></> },
    { label: 'Group', render: (row) => (row.group.group ? <strong>{row.group.group}</strong> : <StatusChip status={row.group.state} meta={GROUP_STATE} />) },
    { label: 'So far', wide: true, render: (row) => `${row.kept} kept, ${row.issued} given out, ${row.given} given` },
  ]
  return (
    <>
      <ListTabs lists={REQUEST_LISTS} counts={query.data?.counts} value={view.list} onChange={view.choose} />
      <DataTable query={query} columns={columns} empty={view.isSearching ? 'Nothing matches this search.' : REQUEST_LISTS[view.list].empty} onPageChange={view.setPage} toolbar={<Toolbar label="Patient, number or phone" view={view} />} />
    </>
  )
}

function Choice({ label, value, onChange, options }) {
  return (
    <TextField select size="small" label={label} value={value} onChange={(event) => onChange(event.target.value)} sx={{ minWidth: 140 }}>
      <MenuItem value="">All</MenuItem>
      {options.map(([key, text]) => <MenuItem key={key} value={key}>{text}</MenuItem>)}
    </TextField>
  )
}

export function UnitsList() {
  const navigate = useNavigate()
  const view = useList(UNIT_LISTS, 'AVAILABLE')
  const [component, setComponent] = useState('')
  const [group, setGroup] = useState('')
  const query = useBloodList('units', { ...view.params, ...(component && { component }), ...(group && { group }) })
  const dialogs = useFormDialog({ change: useBloodChange() })
  const narrow = (set) => (value) => {
    set(value)
    view.setPage(1)
  }

  const { data: setup } = useBloodSetup()
  const receive = () => {
    const requestKey = newRequestKey()
    const said = [] // it may be asked about more than one thing, one after the other
    dialogs.open('change', {
      title: 'A unit from another blood bank',
      text: 'It gets a number of ours, to be written on the bag. Nobody can be given it before it is tested and cleared.',
      fields: receiveFields(setup?.sources ?? []),
      toPayload: (values) => ({ path: 'units', requestKey, ...values }),
      submitLabel: 'Add unit',
      errorAction: (error, sendAgain) => (
        <AnywayButton
          error={error}
          sendAgain={({ anyway }) => {
            said.push(...anyway)
            sendAgain({ anyway: said })
          }}
          labels={{ SAME_NUMBER: 'It is another blood bank', KEEPS_TOO_LONG: 'The date is right' }}
        />
      ),
      onSaved: ({ unit }) => navigate(bloodUnitPath(unit.id)),
    })
  }

  const columns = [
    { label: 'Unit', nowrap: true, render: (row) => <><Link component={RouterLink} to={bloodUnitPath(row.id)} sx={{ fontWeight: 600 }}>No. {row.unitNo}</Link><Small>{row.sourceNo ?? 'Given here'}</Small></> },
    { label: 'What', render: (row) => <><strong>{row.bloodGroup}</strong> {COMPONENTS[row.component]}<Small>{row.volumeMl} ml</Small></> },
    { label: 'Expires', nowrap: true, render: (row) => <Typography color={row.state === 'EXPIRED' ? 'error' : undefined}>{formatPastMoment(row.expiresAt)}</Typography> },
    { label: 'Where', wide: true, render: (row) => row.place ?? '—' },
    { label: 'State', nowrap: true, render: (row) => <StatusChip status={row.state} meta={UNIT_STATE} /> },
  ]
  return (
    <>
      <ListTabs lists={UNIT_LISTS} counts={query.data?.counts} value={view.list} onChange={view.choose} />
      <DataTable
        query={query}
        columns={columns}
        empty={view.isSearching || component || group ? 'Nothing matches this.' : UNIT_LISTS[view.list].empty}
        onPageChange={view.setPage}
        toolbar={
          <Toolbar label="Number of a unit, on any list" view={view}>
            <Choice label="Component" value={component} onChange={narrow(setComponent)} options={Object.entries(COMPONENTS)} />
            <Choice label="Group" value={group} onChange={narrow(setGroup)} options={BLOOD_GROUPS.map((key) => [key, key])} />
            <Button variant="contained" onClick={receive} sx={{ ml: 'auto' }}>Add a unit</Button>
          </Toolbar>
        }
      />
      <FormDialogs {...dialogs} />
    </>
  )
}

const DONOR_STATE = { true: { label: 'May not give', color: 'error' }, false: { label: 'May give', color: 'success' } }

export function DonorsList() {
  const navigate = useNavigate()
  const view = useList()
  const query = useBloodList('donors', view.params)
  const dialogs = useFormDialog({ change: useBloodChange() })
  const add = () => {
    const requestKey = newRequestKey()
    dialogs.open('change', {
      title: 'New donor',
      fields: DONOR_FIELDS,
      toPayload: (values) => ({ path: 'donors', requestKey, ...values }),
      submitLabel: 'Register',
      errorAction: (error, sendAgain) => <AnywayButton error={error} sendAgain={sendAgain} labels={{ DONOR_EXISTS: 'Register anyway' }} />,
      onSaved: ({ donor }) => navigate(bloodDonorPath(donor.id)),
    })
  }

  const columns = [
    { label: 'Donor', render: (row) => <><Link component={RouterLink} to={bloodDonorPath(row.id)} sx={{ fontWeight: 600 }}>{row.name}</Link><Small>No. {row.donorNo}</Small></> },
    { label: 'Phone', nowrap: true, render: (row) => row.phone ?? '—' },
    { label: 'Last gave', nowrap: true, render: (row) => (row.lastDonatedOn ? formatPastDay(row.lastDonatedOn) : 'Never') },
    { label: 'State', nowrap: true, render: (row) => <StatusChip status={String(row.isBarred)} meta={DONOR_STATE} /> },
  ]
  return (
    <>
      <DataTable
        query={query}
        columns={columns}
        empty={view.isSearching ? 'Nobody matches this search.' : 'No donors yet.'}
        onPageChange={view.setPage}
        toolbar={<Toolbar label="Name, phone or donor number" view={view}><Button variant="contained" onClick={add} sx={{ ml: 'auto' }}>New donor</Button></Toolbar>}
      />
      <FormDialogs {...dialogs} />
    </>
  )
}

/** Whose group was measured, and from which tubes. */
export function GroupsList() {
  const view = useList()
  const query = useBloodList('samples', view.params)
  const dialogs = useFormDialog({ change: useBloodChange() })
  const add = (patient) =>
    dialogs.open('change', {
      title: patient ? `Another sample of ${patient.name}` : 'A sample tested',
      text: 'Two samples taken at different times have to agree. Write down only what you measured yourself from this tube.',
      fields: SAMPLE_FIELDS,
      initialValues: { patientNo: patient?.patientNo, takenAt: toLocalInput() },
      toPayload: (values) => ({ path: 'samples', ...values, takenAt: toMoment(values.takenAt) }),
      submitLabel: 'Save sample',
    })
  const cancel = (sample) =>
    dialogs.open('change', { title: `Cancel tube ${sample.label}?`, fields: CANCEL_SAMPLE_FIELDS, toPayload: (values) => ({ path: `samples/${sample.id}/cancel`, ...values }), submitLabel: 'Cancel sample' })

  const columns = [
    { label: 'Patient', render: (row) => <><Typography sx={{ fontWeight: 600 }}>{row.name}</Typography><Small>No. {row.patientNo}</Small></> },
    { label: 'Group', nowrap: true, render: (row) => <>{row.group && <strong>{row.group} </strong>}<StatusChip status={row.state} meta={GROUP_STATE} /></> },
    {
      label: 'Samples',
      render: (row) =>
        row.samples.map((sample) => (
          <Box key={sample.id} sx={{ '& + &': { mt: 1 } }}>
            <Typography variant="body2" sx={{ textDecoration: sample.cancelledAt ? 'line-through' : 'none' }}>
              <strong>{sample.bloodGroup}</strong>, tube {sample.label}, taken {formatMoment(sample.takenAt)} by {sample.takenBy}
              {!sample.cancelledAt && <Button size="small" color="inherit" onClick={() => cancel(sample)} sx={{ ml: 0.5, py: 0 }}>Cancel</Button>}
            </Typography>
            <Small>{sample.cancelledAt ? `Cancelled by ${sample.cancelledBy}: ${sample.cancelReason}` : `Tested by ${sample.testedBy}${sample.note ? `. ${sample.note}` : ''}`}</Small>
          </Box>
        )),
    },
    { label: 'Actions', align: 'right', nowrap: true, render: (row) => <Button size="small" onClick={() => add(row)}>Another sample</Button> },
  ]
  return (
    <>
      <DataTable
        query={query}
        columns={columns}
        empty={view.isSearching ? 'Nothing matches this search.' : 'No patient’s group has been measured yet.'}
        onPageChange={view.setPage}
        toolbar={<Toolbar label="Patient or tube" view={view}><Button variant="contained" onClick={() => add()} sx={{ ml: 'auto' }}>Add a sample</Button></Toolbar>}
      />
      <FormDialogs {...dialogs} />
    </>
  )
}
