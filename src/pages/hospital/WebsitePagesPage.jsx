import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { previewPath, websitePagePath } from '../../constants/routes.js'
import { PAGE_STATUS, pageStatus } from '../../constants/siteSections.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddPage, useAddStarters, usePages } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'
import { formatDateTime } from '../../utils/format.js'

const TITLE_FIELD = [{ name: 'title', label: 'Title', required: true, full: true, maxLength: 150, hint: 'For example: Our services' }]

/** Pages the hospital can start from instead of an empty one. */
function Starters({ starters }) {
  const add = useAddStarters()
  if (starters.length === 0) return null
  return (
    <Panel title="Ready-made pages" note="They come as drafts. What only you know is marked ⟦like this⟧." flush>
      {add.isError && <Alert severity="error" sx={{ mx: 2.5, mb: 1.5 }}>{add.error.message}</Alert>}
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {starters.map(({ key, title, about }) => (
          <Box key={key} component="li" sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1.5, borderTop: `1px solid ${tokens.lineSoft}` }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
              <Typography variant="body2" color="textSecondary">{about}</Typography>
            </Box>
            <Button size="small" variant="outlined" aria-label={`Add: ${title}`} loading={add.isPending && add.variables?.includes(key)} disabled={add.isPending} onClick={() => add.mutate([key])} sx={{ ml: 'auto', flexShrink: 0 }}>Add</Button>
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

/** The pages behind the front page, and the sections on it that the hospital writes. */
function WebsitePagesPage() {
  const navigate = useNavigate()
  const query = usePages()
  const dialogs = useFormDialog({ add: useAddPage() })
  const { pages, starters = [] } = query.data ?? {}

  const columns = [
    {
      label: 'Page',
      render: ({ id, title, slug, isHome }) => (
        <>
          <Link component={RouterLink} to={websitePagePath(id)} sx={{ fontWeight: 600 }}>{title}</Link>
          <Typography variant="body2" color="textSecondary">{isHome ? 'Sections of your front page' : `/page/${slug}`}</Typography>
        </>
      ),
    },
    { label: 'Status', render: (page) => <StatusChip status={pageStatus(page)} meta={PAGE_STATUS} /> },
    { label: 'Last changed', wide: true, nowrap: true, render: ({ updatedAt }) => formatDateTime(updatedAt) },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: ({ id, slug, isHome }) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" component={RouterLink} to={websitePagePath(id)}>Edit</Button>
          <Button size="small" color="inherit" href={previewPath(isHome ? '' : `/page/${slug}`)} target="_blank">Preview</Button>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Pages"
        description="Services, visiting hours, packages: anything that needs more room than the front page has. A published page shows in your menu by itself."
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => dialogs.open('add', { title: 'Add a page', fields: TITLE_FIELD, submitLabel: 'Add page', onSaved: ({ page }) => navigate(websitePagePath(page.id)) })}>Add page</Button>
        }
      />
      <Columns sideWidth="minmax(340px, 0.5fr)" side={starters.length > 0 && <Starters starters={starters} />}>
        <DataTable query={{ ...query, data: pages }} columns={columns} empty="No pages yet. Add a ready-made one, or start with an empty one." />
      </Columns>
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WebsitePagesPage
