import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { ROUTES } from '../../constants/routes.js'
import { telLink } from '../../helper/site.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useWebsite } from '../../hooks/useWebsite.js'
import { useAnswerMessage, useMessages, useRemoveMessage } from '../../hooks/useWebsiteContent.js'
import { formatDateTime } from '../../utils/format.js'

/** What visitors wrote through the web page: those nobody answered yet first. */
function WebsiteMessagesPage() {
  const [page, setPage] = useState(1)
  const query = useMessages({ page })
  const { data: website } = useWebsite()
  const answer = useAnswerMessage()
  const dialogs = useFormDialog({ remove: useRemoveMessage() })

  const words = ({ text, answeredAt }, sx) => <Typography color={answeredAt ? 'textSecondary' : undefined} sx={{ maxWidth: 820, whiteSpace: 'pre-line', overflowWrap: 'anywhere', ...sx }}>{text}</Typography>
  const buttons = ({ id, name, answeredAt }, sx) => (
    <Box sx={{ display: 'inline-flex', gap: 1, ...sx }}>
      <Button size="small" variant={answeredAt ? 'text' : 'contained'} color={answeredAt ? 'inherit' : 'primary'} loading={answer.isPending && answer.variables?.id === id} onClick={() => answer.mutate({ id, isAnswered: !answeredAt })}>{answeredAt ? 'Not answered' : 'Mark as answered'}</Button>
      <Button size="small" color="error" onClick={() => dialogs.open('remove', { title: `Delete the message from ${name}?`, text: 'It can’t be brought back.', fields: [], toPayload: () => ({ id }), submitLabel: 'Delete' })}>Delete</Button>
    </Box>
  )
  // On a phone the message and its buttons stand under the name.
  const columns = [
    {
      label: 'From',
      render: ({ name, phone, email, createdAt, ...row }) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{name}</Typography>
          <Typography variant="body2"><Link href={telLink(phone)}>{phone}</Link></Typography>
          {email && <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}><Link href={`mailto:${email}`}>{email}</Link></Typography>}
          <Typography variant="body2" color="textSecondary">{formatDateTime(createdAt)}</Typography>
          {words(row, { mt: 1, display: { sm: 'none' } })}
          {buttons({ name, ...row }, { mt: 1, display: { xs: 'inline-flex', sm: 'none' } })}
        </>
      ),
    },
    { label: 'Message', wide: true, render: (row) => words(row) },
    { label: 'Answered', wide: true, render: ({ answeredAt, answeredBy }) => (answeredAt ? <>{answeredBy?.name}<Typography variant="body2" color="textSecondary">{formatDateTime(answeredAt)}</Typography></> : 'Not yet') },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      wide: true,
      render: (row) => buttons(row),
    },
  ]

  return (
    <Box>
      <PageHeader title="Messages" description="What visitors wrote to you through your web page. Call or write to them, then mark it as answered. Delete what you no longer need: people may write about an illness." />
      {website && !website.takesMessages && <Alert severity="info" sx={{ mb: 2 }} action={<Button component={RouterLink} to={ROUTES.WEBSITE_FRONT} color="inherit" size="small">Front page</Button>}>Visitors can’t write to you yet. Turn it on under “Messages” on the front page.</Alert>}
      {answer.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={answer.reset}>{answer.error.message}</Alert>}
      <DataTable query={query} columns={columns} onPageChange={setPage} empty="No messages yet." />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WebsiteMessagesPage
