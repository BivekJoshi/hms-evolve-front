import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { previewPath, ROUTES, websitePostPath } from '../../constants/routes.js'
import { POST_STATUS } from '../../constants/siteSections.js'
import { POST_KINDS } from '../../constants/website.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { usePosts, useRemovePost } from '../../hooks/useWebsiteContent.js'
import { formatDateTime } from '../../utils/format.js'

/** News, health advice and notices for the hospital's web page. */
function WebsitePostsPage() {
  const [page, setPage] = useState(1)
  const query = usePosts({ page })
  const dialogs = useFormDialog({ remove: useRemovePost() })

  const columns = [
    {
      label: 'Title',
      render: ({ id, title, summary }) => (
        <>
          <Link component={RouterLink} to={websitePostPath(id)} sx={{ fontWeight: 600 }}>{title}</Link>
          {summary && <Typography variant="body2" color="textSecondary">{summary}</Typography>}
        </>
      ),
    },
    { label: 'Kind', wide: true, nowrap: true, render: ({ kind }) => POST_KINDS[kind].label },
    { label: 'Visitors see it', render: ({ state }) => <StatusChip status={state} meta={POST_STATUS} /> },
    { label: 'Comes out', wide: true, nowrap: true, render: ({ publishedAt }) => formatDateTime(publishedAt) },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: ({ id, slug, title }) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" component={RouterLink} to={websitePostPath(id)}>Edit</Button>
          <Button size="small" color="inherit" href={previewPath(`/news/${slug}`)} target="_blank">Preview</Button>
          <Button size="small" color="error" onClick={() => dialogs.open('remove', { title: `Delete “${title}”?`, text: 'It can’t be brought back. To take it off the page for a while, edit it and choose “Not yet”.', fields: [], toPayload: () => ({ id }), submitLabel: 'Delete' })}>Delete</Button>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="News"
        description="A new doctor, a free camp, a holiday, advice for the monsoon. The latest three stand on your front page."
        action={<Button variant="contained" size="large" startIcon={<AddOutlined />} component={RouterLink} to={ROUTES.WEBSITE_NEW_POST}>Write news</Button>}
      />
      <DataTable query={query} columns={columns} onPageChange={setPage} empty="No news yet. What would you tell a patient who asks “what’s new?”" />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WebsitePostsPage
