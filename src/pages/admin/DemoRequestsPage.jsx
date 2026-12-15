import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { useAnswerDemoRequest, useDemoRequests } from '../../hooks/useDemoRequests.js'
import { formatDateTime } from '../../utils/format.js'

/** People who asked for a demo on the landing page, those still waiting first. */
function DemoRequestsPage() {
  const [page, setPage] = useState(1)
  const requests = useDemoRequests({ page })
  const answer = useAnswerDemoRequest()

  const columns = [
    { label: 'Email', render: (row) => <Link href={`mailto:${row.email}`} sx={{ fontWeight: 600 }}>{row.email}</Link> },
    { label: 'Asked', nowrap: true, render: (row) => formatDateTime(row.createdAt) },
    {
      label: 'Answered',
      render: (row) =>
        row.answeredAt ? (
          <>
            {formatDateTime(row.answeredAt)}
            {row.answeredBy && <Typography variant="body2" color="text.secondary">{row.answeredBy.name}</Typography>}
          </>
        ) : (
          'Waiting'
        ),
    },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Button
          size="small"
          variant={row.answeredAt ? 'text' : 'contained'}
          color={row.answeredAt ? 'inherit' : 'primary'}
          loading={answer.isPending && answer.variables?.id === row.id}
          onClick={() => answer.mutate({ id: row.id, answered: !row.answeredAt })}
        >
          {row.answeredAt ? 'Open again' : 'Mark answered'}
        </Button>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader title="Demo requests" description="Sent from the form on the landing page. Email each person, then mark the request answered." />
      {answer.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={answer.reset}>{answer.error.message}</Alert>}
      <DataTable query={requests} columns={columns} empty="Nobody has asked for a demo yet." onPageChange={setPage} />
    </Box>
  )
}

export default DemoRequestsPage
