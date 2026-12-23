import { useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { AMBULANCE_FIELDS, AMBULANCE_STATE, newTripFields, TRIP_LISTS, TRIP_STATE } from '../../constants/ambulance.js'
import { tripPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAmbulances, useSaveAmbulance, useSaveTrip, useSetInService, useTrips } from '../../hooks/useAmbulances.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoment, toMoment } from '../../utils/hospitalTime.js'

const EMPTY = { OPEN: 'No ambulance is asked for or on its way.', DONE: 'No trips yet.', CANCELLED: 'Nothing was cancelled.' }

const columns = [
  {
    label: 'Trip',
    render: (trip) => (
      <>
        <Link component={RouterLink} to={tripPath(trip.id)} sx={{ fontWeight: 600 }}>{trip.pickUp}</Link>
        <Typography variant="body2">to {trip.destination}</Typography>
        <Typography variant="body2" color="textSecondary">{trip.patient?.name ?? trip.patientName ?? 'Patient not known'}</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ display: { sm: 'none' } }}>{[formatMoment(trip.askedAt), trip.ambulance?.plateNo].filter(Boolean).join(', ')}</Typography>
      </>
    ),
  },
  { label: 'Asked', wide: true, nowrap: true, render: (trip) => formatMoment(trip.askedAt) },
  { label: 'By', wide: true, render: (trip) => <>{trip.callerName}<Typography variant="body2" color="textSecondary">{trip.callerPhone}</Typography></> },
  { label: 'Ambulance', wide: true, render: (trip) => trip.ambulance ? <>{trip.ambulance.plateNo}<Typography variant="body2" color="textSecondary">{trip.driverName}</Typography></> : '—' },
  { label: 'Status', render: (trip) => <StatusChip status={trip.state} meta={TRIP_STATE} /> },
]

/** The vehicles, which of them can go now, and who asked for one. */
function AmbulancesPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const tab = Object.hasOwn(TRIP_LISTS, asked ?? '') ? asked : 'OPEN'
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const trips = useTrips({ list: tab, page, ...(search && { search }) })
  const { data: ambulances, error } = useAmbulances()
  const inService = useSetInService()
  const dialogs = useFormDialog({ ambulance: useSaveAmbulance(), trip: useSaveTrip() })
  const counts = trips.data?.counts ?? {}

  const newTrip = () => {
    const requestKey = newRequestKey()
    dialogs.open('trip', {
      title: 'Somebody asks for an ambulance',
      fields: newTripFields(ambulances ?? []),
      toPayload: ({ ambulanceId, askedAt, ...values }) => ({ ...values, requestKey, ...(ambulanceId && { ambulanceId: Number(ambulanceId) }), ...(askedAt && { askedAt: toMoment(askedAt) }) }),
      submitLabel: 'Write down',
      onSaved: ({ trip }) => navigate(tripPath(trip.id)),
    })
  }
  const edit = (ambulance) => {
    const id = ambulance?.id
    dialogs.open('ambulance', { title: ambulance ? `Change ${ambulance.plateNo}` : 'Add an ambulance', fields: AMBULANCE_FIELDS, initialValues: ambulance, toPayload: (values) => ({ id, ...values }), submitLabel: ambulance ? 'Save' : 'Add' })
  }

  const vehicles = (
    <Panel title="Ambulances" action={can('ambulance:manage') && <Button size="small" variant="outlined" onClick={() => edit()}>Add</Button>}>
      {error && <Alert severity="error">{error.message}</Alert>}
      {inService.isError && <Alert severity="error" sx={{ mb: 1.5 }} onClose={inService.reset}>{inService.error.message}</Alert>}
      <EntryList
        empty={ambulances ? 'None on the list yet.' : ''}
        items={(ambulances ?? []).map((ambulance) => {
          const { id, plateNo, driverName, driverPhone, note, isInService, state, trip } = ambulance
          return {
            id,
            title: plateNo,
            chip: <StatusChip status={state} meta={AMBULANCE_STATE} />,
            lines: [[driverName, driverPhone].filter(Boolean).join(', '), note, state === 'OUT' && !isInService && 'Goes out of service when it is back'],
            action: (
              <>
                {trip && <Button size="small" component={RouterLink} to={tripPath(trip.id)}>Open trip</Button>}
                {can('ambulance:trips') && <Button size="small" color="inherit" loading={inService.isPending && inService.variables?.id === id} onClick={() => inService.mutate({ id, isInService: !isInService })}>{isInService ? 'Out of service' : 'Back in service'}</Button>}
                {can('ambulance:manage') && <Button size="small" color="inherit" onClick={() => edit(ambulance)}>Change</Button>}
              </>
            ),
          }
        })}
      />
    </Panel>
  )

  return (
    <Box>
      <PageHeader
        title="Ambulances"
        description="Which ambulance can go now, and where the others are."
        action={can('ambulance:trips') && <Button variant="contained" size="large" startIcon={<AddOutlined />} disabled={!ambulances} onClick={newTrip}>New call</Button>}
      />
      <Columns side={vehicles} sideWidth="420px" sideFirst>
        <Tabs
          value={tab}
          onChange={(event, next) => {
            setSearchParams(next === 'OPEN' ? {} : { list: next }, { replace: true })
            setPage(1)
          }}
          variant="scrollable"
        >
          {Object.entries(TRIP_LISTS).map(([key, label]) => <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />)}
        </Tabs>
        <DataTable
          query={trips}
          columns={columns}
          empty={search ? 'Nothing matches this search.' : EMPTY[tab]}
          onPageChange={setPage}
          toolbar={
            <TextField
              label="Search"
              placeholder="Name, phone, place or number plate"
              size="small"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setPage(1)
              }}
              sx={{ m: 2, width: 340, maxWidth: 'calc(100% - 32px)' }}
            />
          }
        />
      </Columns>
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default AmbulancesPage
