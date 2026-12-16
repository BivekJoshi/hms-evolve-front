import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { EDIT_SELF_FIELDS, EDIT_STAFF_FIELDS, NEW_STAFF_FIELDS, STAFF_STATUS } from '../../constants/booking.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { staffMemberPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useCreateStaff, useStaff, useUpdateStaff } from '../../hooks/useStaff.js'
import { useRunningOut } from '../../hooks/useHr.js'
import { formatDate } from '../../utils/format.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

function StaffPage() {
  const { user } = useAuth()
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState(null) // { person } | null; person undefined = new
  const search = useDebouncedValue(text.trim())
  const query = useStaff({ page, ...(search && { search }) })
  const create = useCreateStaff()
  const update = useUpdateStaff()
  const toggle = useUpdateStaff()
  const [notice, setNotice] = useState('')
  const { data: papers = [] } = useRunningOut()
  const today = hospitalDay()

  const person = dialog?.person
  const personId = person?.id
  const editFields = personId === user.id ? EDIT_SELF_FIELDS : EDIT_STAFF_FIELDS

  const open = (next) => {
    create.reset()
    update.reset()
    setNotice('')
    setDialog(next)
  }

  const columns = [
    {
      label: 'Name',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>
            {row.name}
            {row.id === user.id && ' (you)'}
          </Typography>
          <Typography variant="body2" color="textSecondary">{row.email}</Typography>
        </>
      ),
    },
    { label: 'Role', render: (row) => ROLE_LABELS[row.role] },
    { label: 'Phone', nowrap: true, render: (row) => row.phone ?? '—' },
    { label: 'Last signed in', nowrap: true, render: (row) => formatDate(row.lastLogin) },
    {
      label: 'Status',
      render: (row) => (
        <>
          <StatusChip status={String(row.isActive)} meta={STAFF_STATUS} />
          {row.twoStepOn && <Typography variant="body2" color="textSecondary" noWrap>Two-step sign-in</Typography>}
        </>
      ),
    },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" component={RouterLink} to={staffMemberPath(row.id)}>
            Details
          </Button>
          <Button size="small" variant="outlined" onClick={() => open({ person: row })}>
            Edit
          </Button>
          {row.id !== user.id && (
            <Button
              size="small"
              color="inherit"
              loading={toggle.isPending && toggle.variables?.id === row.id}
              onClick={() => toggle.mutate({ id: row.id, isActive: !row.isActive })}
            >
              {row.isActive ? 'Switch off' : 'Switch on'}
            </Button>
          )}
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Staff"
        description="Everyone who can sign in to your hospital. Switching an account off signs that person out at once."
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => open({})}>
            Add staff
          </Button>
        }
      />
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {papers.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {papers.map(({ id, paperId, name, what, until }) => (
            <Typography key={`${id}-${paperId}`} variant="body2">
              <Link component={RouterLink} to={staffMemberPath(id)} color="inherit">{name}</Link>: {what} {until < today ? 'ran out on' : 'runs out on'} {formatDay(until)}
            </Typography>
          ))}
        </Alert>
      )}
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={toggle.reset}>{toggle.error.message}</Alert>}
      <DataTable
        query={query}
        columns={columns}
        empty="No staff match this search."
        onPageChange={setPage}
        toolbar={
          <TextField
            label="Search"
            placeholder="Name, email or phone"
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
      {dialog && (
        <FormDialog
          title={person ? `Edit ${person.name}` : 'Add staff'}
          fields={person ? editFields : NEW_STAFF_FIELDS}
          initialValues={person}
          mutation={person ? update : create}
          toPayload={(values) => (personId ? { id: personId, ...values } : values)}
          submitLabel={person ? 'Save changes' : 'Add staff'}
          onClose={() => setDialog(null)}
          onSaved={({ message }) => {
            setDialog(null)
            setNotice(message)
          }}
        />
      )}
    </Box>
  )
}

export default StaffPage
