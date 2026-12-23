import { useState } from 'react'
import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import SetupList from '../../components/common/SetupList.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { leaveFields, leavePayload, LEAVE_STATUS, LEAVE_TYPE_FIELDS, REFUSE_FIELDS, sayDays } from '../../constants/hr.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCancelLeave, useCreateLeaveType, useDecideLeave, useLeave, useLeaveTypes, useUpdateLeaveType, useWriteLeave } from '../../hooks/useHr.js'
import { useStaff } from '../../hooks/useStaff.js'
import { formatDay, formatPeriod } from '../../utils/hospitalTime.js'

const typeColumns = [
  { label: 'Kind', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Days a year', render: (row) => row.daysPerYear ?? 'No limit' },
  { label: 'Paid', render: (row) => (row.isPaid ? 'Yes' : 'No') },
]

const typePayload = (mutation) => ({ ...mutation, mutate: ({ isPaid, ...values }, options) => mutation.mutate({ ...values, ...(isPaid !== undefined && { isPaid: String(isPaid) === 'true' }) }, options) })

/** The kinds of leave people can ask for. */
function LeaveTypes() {
  const create = useCreateLeaveType()
  const update = useUpdateLeaveType()
  const toggle = useUpdateLeaveType()
  return (
    <SetupList
      title="Kinds of leave"
      description="People choose from these when they ask for leave. Check the number of days against the labour law and your own rules."
      addLabel="Add kind of leave"
      query={useLeaveTypes()}
      create={typePayload(create)}
      update={typePayload(update)}
      toggle={toggle}
      fields={LEAVE_TYPE_FIELDS}
      newValues={{ isPaid: 'true' }}
      editNote="A new number of days counts for the whole of this year."
      columns={typeColumns}
      empty="None yet. People can ask for leave once you add some."
    />
  )
}

/** What people asked for, and answering it. */
function LeaveRequests({ dialogs, decide }) {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const query = useLeave({ page })
  const cancel = useCancelLeave()

  const columns = [
    {
      label: 'Who',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{row.person.name}</Typography>
          <Typography variant="body2" color="textSecondary">{ROLE_LABELS[row.person.role]}</Typography>
        </>
      ),
    },
    { label: 'Days', nowrap: true, render: (row) => <>{row.fromDay === row.toDay ? formatDay(row.fromDay) : formatPeriod(row.fromDay, row.toDay)}<Typography variant="body2" color="textSecondary">{sayDays(row.days)}</Typography></> },
    { label: 'Kind', render: (row) => <>{row.leaveType.name}{!row.leaveType.isPaid && <Typography variant="body2" color="textSecondary">Unpaid</Typography>}</> },
    { label: 'Reason', render: (row) => row.reason ?? '—' },
    {
      label: 'Status',
      render: (row) => (
        <>
          <StatusChip status={row.status} meta={LEAVE_STATUS} />
          {row.decidedBy && <Typography variant="body2" color="textSecondary">{[row.decidedBy, row.decisionNote].filter(Boolean).join(': ')}</Typography>}
        </>
      ),
    },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => {
        if (row.status === 'ASKED' && row.userId === user.id) return <Typography variant="body2" color="textSecondary">Another admin answers yours</Typography>
        if (row.status === 'ASKED') {
          return (
            <Box sx={{ display: 'inline-flex', gap: 1 }}>
              <Button size="small" variant="contained" loading={decide.isPending && decide.variables?.id === row.id} onClick={() => decide.mutate({ id: row.id, approve: true }, { onSuccess: ({ message }) => dialogs.setNotice(message) })}>Approve</Button>
              <Button size="small" color="error" onClick={() => dialogs.open('refuse', { title: `Refuse the leave of ${row.person.name}?`, fields: REFUSE_FIELDS, toPayload: (values) => ({ id: row.id, approve: false, ...values }), submitLabel: 'Refuse leave' })}>Refuse</Button>
            </Box>
          )
        }
        return row.status === 'APPROVED' && <Button size="small" color="error" loading={cancel.isPending && cancel.variables?.id === row.id} onClick={() => cancel.mutate({ id: row.id }, { onSuccess: ({ message }) => dialogs.setNotice(message) })}>Cancel</Button>
      },
    },
  ]

  return (
    <>
      {(decide.isError || cancel.isError) && <Alert severity="error" sx={{ mb: 2 }}>{(decide.error ?? cancel.error).message}</Alert>}
      <DataTable query={query} columns={columns} empty="Nobody has asked for leave yet." onPageChange={setPage} />
    </>
  )
}

/** Leave, for the admin: answering people, writing it down for them, and the kinds there are. */
function LeavePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const view = searchParams.get('view') === 'kinds' ? 'kinds' : 'leave'
  const { data: types = [] } = useLeaveTypes()
  const { data: staff } = useStaff({ pageSize: 100 })
  const decide = useDecideLeave()
  const dialogs = useFormDialog({ write: useWriteLeave(), refuse: useDecideLeave() })
  const [person, setPerson] = useState(null)
  const personId = person?.id
  const personName = person?.name
  const inUse = types.filter((type) => type.isActive)
  const firstTypeId = inUse[0]?.id

  const write = () => {
    const requestKey = newRequestKey()
    dialogs.open('write', {
      title: `Leave of ${personName}`,
      text: 'It counts as approved.',
      fields: leaveFields(types),
      initialValues: { isHalfDay: 'false', leaveTypeId: firstTypeId },
      toPayload: (values) => ({ ...leavePayload(values), staffId: personId, requestKey }),
      submitLabel: 'Save leave',
      onSaved: () => setPerson(null),
    })
  }

  return (
    <Box>
      <PageHeader title="Leave" />
      <Tabs value={view} onChange={(event, next) => setSearchParams(next === 'kinds' ? { view: next } : {}, { replace: true })} sx={{ mb: 2.5 }}>
        <Tab value="leave" label="Who is away" />
        <Tab value="kinds" label="Kinds of leave" />
      </Tabs>
      {view === 'kinds' && <LeaveTypes />}
      {view === 'leave' && (
        <>
          {inUse.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
              <Autocomplete
                size="small"
                options={(staff?.rows ?? []).filter((row) => row.isActive)}
                value={person}
                onChange={(event, next) => setPerson(next)}
                getOptionLabel={(row) => row.name}
                getOptionKey={(row) => row.id}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                renderInput={(props) => <TextField {...props} label="Write down leave for" />}
                sx={{ width: 300, maxWidth: '100%' }}
              />
              <Button variant="outlined" disabled={!person} onClick={write}>Write down</Button>
            </Box>
          )}
          <LeaveRequests dialogs={dialogs} decide={decide} />
        </>
      )}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default LeavePage
