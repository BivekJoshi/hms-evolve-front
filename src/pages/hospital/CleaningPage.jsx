import { useState } from 'react'
import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { askCleaningFields, CLEANED_FIELDS, CLEANING_KINDS, CLEANING_STATUS, cleaningPayload, NOT_NEEDED_FIELDS } from '../../constants/cleaning.js'
import { URGENT } from '../../constants/store.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAskCleaning, useChangeCleaning, useCleaned, useCleaning, useCleaningPlaces } from '../../hooks/useCleaning.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const nameOf = ({ kind, place }) => place || CLEANING_KINDS[kind]

const doneColumns = [
  {
    label: 'Where',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{[nameOf(row), row.ward?.name].filter(Boolean).join(', ')}</Typography>
        <Typography variant="body2" color="textSecondary">{[row.kind !== 'BED' && row.place && CLEANING_KINDS[row.kind], row.note].filter(Boolean).join(' · ')}</Typography>
      </>
    ),
  },
  { label: 'What', render: (row) => <StatusChip status={row.status} meta={CLEANING_STATUS} /> },
  {
    label: 'By',
    render: (row) => (
      <>
        <Typography>{row.closedBy}</Typography>
        <Typography variant="body2" color="textSecondary">{formatMoment(row.closedAt)}</Typography>
      </>
    ),
  },
  { label: 'Asked', wide: true, render: (row) => `${row.createdBy}, ${formatMoment(row.createdAt)}` },
  { label: 'Note', wide: true, render: (row) => row.result ?? '—' },
]

/** What has to be cleaned, ward by ward. A bed comes onto it by itself when its patient leaves. */
function CleaningPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const showsDone = searchParams.get('list') === 'CLOSED'
  const [page, setPage] = useState(1)
  const { data: wards, isPending, error } = useCleaning()
  const done = useCleaned({ page }, { enabled: showsDone })
  const places = useCleaningPlaces()
  const start = useChangeCleaning()
  const dialogs = useFormDialog({ ask: useAskCleaning(), change: useChangeCleaning() })
  const canWork = can('cleaning:work')
  const count = wards?.reduce((sum, ward) => sum + ward.tasks.length, 0)

  const ask = () => {
    const requestKey = newRequestKey()
    dialogs.open('ask', { title: 'Ask for cleaning', fields: askCleaningFields(places.data ?? []), toPayload: (values) => ({ ...cleaningPayload(values), requestKey }), submitLabel: 'Put on the list' })
  }
  const close = (task, action) =>
    dialogs.open('change', {
      title: action === 'done' ? `${nameOf(task)} is clean` : 'Take it off the list?',
      text: action === 'cancel' && task.kind === 'BED' ? 'The bed then counts as ready for the next patient.' : undefined,
      fields: action === 'done' ? CLEANED_FIELDS : NOT_NEEDED_FIELDS,
      toPayload: (values) => ({ id: task.id, action, ...values }),
      submitLabel: action === 'done' ? 'It is clean' : 'Take off the list',
    })

  return (
    <Box>
      <PageHeader
        title="Cleaning"
        description="A bed comes onto the list when its patient leaves. Anything else can be asked for."
        action={<Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={ask} disabled={!places.data}>Ask for cleaning</Button>}
      />
      <Tabs value={showsDone ? 'CLOSED' : 'OPEN'} onChange={(event, next) => { setSearchParams(next === 'OPEN' ? {} : { list: next }, { replace: true }); setPage(1) }} sx={{ mb: 2.5 }}>
        <Tab value="OPEN" label={count ? `To do (${count})` : 'To do'} />
        <Tab value="CLOSED" label="Done" />
      </Tabs>
      {start.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={start.reset}>{start.error.message}</Alert>}

      {showsDone && <DataTable query={done} columns={doneColumns} empty="Nothing has been cleaned yet." onPageChange={setPage} />}
      {!showsDone && isPending && <PageLoader />}
      {!showsDone && error && <Alert severity="error">{error.message}</Alert>}
      {!showsDone && count === 0 && <Alert severity="success">Everything is clean.</Alert>}
      {!showsDone && wards && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 2.5, alignItems: 'start' }}>
          {wards.map((ward) => (
            <Panel key={ward.id ?? 'other'} title={ward.name ?? 'Other places'}>
              <EntryList
                items={ward.tasks.map((task) => ({
                  id: task.id,
                  title: nameOf(task),
                  chip: (
                    <>
                      {task.isUrgent && <StatusChip status="URGENT" meta={URGENT} />}
                      <StatusChip status={task.status} meta={CLEANING_STATUS} />
                    </>
                  ),
                  lines: [task.kind !== 'BED' && task.place && CLEANING_KINDS[task.kind], task.note, task.bed?.isTaken && 'Somebody is already in this bed.'],
                  by: task.startedBy ? `${task.startedBy} since ${formatMoment(task.startedAt)}` : `${task.createdBy}, ${formatMoment(task.createdAt)}`,
                  children: canWork && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                      {task.status === 'TO_DO' && <Button size="small" variant="outlined" loading={start.isPending && start.variables?.id === task.id} onClick={() => start.mutate({ id: task.id, action: 'start' })}>Start</Button>}
                      <Button size="small" variant="contained" onClick={() => close(task, 'done')}>It is clean</Button>
                      <Button size="small" color="inherit" onClick={() => close(task, 'cancel')}>Not needed</Button>
                    </Box>
                  ),
                }))}
              />
            </Panel>
          ))}
        </Box>
      )}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default CleaningPage
