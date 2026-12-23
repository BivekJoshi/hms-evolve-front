import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import ListTabs from '../../components/common/ListTabs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { COMPLAINT_ABOUT, COMPLAINT_LISTS, complaintFields, toComplaint } from '../../constants/incident.js'
import { complaintPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useComplaintOptions, useComplaints, useTakeComplaint } from '../../hooks/useIncidents.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const sayDays = (days) => (days === 0 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'}`)

/** What patients and families say. The desk writes it down and sees its own; the admins see and answer all. */
function ComplaintsPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const asked = searchParams.get('list')
  const list = Object.hasOwn(COMPLAINT_LISTS, asked ?? '') ? asked : 'OPEN'
  const [page, setPage] = useState(1)
  const query = useComplaints({ list, page })
  const { data: options, error } = useComplaintOptions()
  const dialogs = useFormDialog({ take: useTakeComplaint() })

  const take = () => {
    const requestKey = newRequestKey()
    dialogs.open('take', { title: 'Write down what was said', text: 'The hospital’s admins read it and answer.', fields: complaintFields(options), initialValues: { isPraise: 'no' }, toPayload: (values) => ({ ...toComplaint(values), requestKey }), submitLabel: 'Save' })
  }

  const columns = [
    { label: 'About', render: (row) => <><Link component={RouterLink} to={complaintPath(row.id)} sx={{ fontWeight: 600 }}>{COMPLAINT_ABOUT[row.about]}, no. {row.complaintNo}</Link><Typography variant="body2" color="textSecondary">{[row.department?.name, row.staff?.name].filter(Boolean).join(', ')}</Typography></> },
    { label: 'What they said', wide: true, render: (row) => <Typography variant="body2" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{row.text}</Typography> },
    { label: 'From', render: (row) => row.fromName ?? row.patient?.name ?? 'Not said' },
    { label: 'Taken', wide: true, nowrap: true, render: (row) => <>{formatMoment(row.createdAt)}<Typography variant="body2" color="textSecondary">{row.takenBy}</Typography></> },
    ...(list === 'PRAISE' ? [] : [{ label: list === 'OPEN' ? 'Open for' : 'Was open', nowrap: true, render: (row) => (row.daysOpen === null ? '—' : sayDays(row.daysOpen)) }]),
  ]

  return (
    <>
      <PageHeader
        title="Complaints and praise"
        description={can('complaint:answer') ? undefined : 'What you wrote down for patients and families, and what came of it.'}
        action={<Button variant="contained" size="large" onClick={take} disabled={!options}>Write one down</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      <ListTabs
        lists={COMPLAINT_LISTS}
        counts={query.data?.counts}
        value={list}
        onChange={(next) => {
          setSearchParams(next === 'OPEN' ? {} : { list: next }, { replace: true })
          setPage(1)
        }}
      />
      <DataTable query={query} columns={columns} empty={COMPLAINT_LISTS[list].empty} onPageChange={setPage} />
      <FormDialogs {...dialogs} />
    </>
  )
}

export default ComplaintsPage
