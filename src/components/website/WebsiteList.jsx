import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import AddOutlined from '@mui/icons-material/AddOutlined'
import ArrowDownwardOutlined from '@mui/icons-material/ArrowDownwardOutlined'
import ArrowUpwardOutlined from '@mui/icons-material/ArrowUpwardOutlined'
import DataTable from '../common/DataTable.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import PageHeader from '../common/PageHeader.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { SHOWN } from '../../constants/website.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useWebsiteList } from '../../hooks/useWebsite.js'

/**
 * The page for one of the two lists on the hospital's web page, `name` "faqs" or
 * "testimonials". `thing` is what one is called, `nameOf(row)` how this one is told
 * apart, `column` shows it. `addFields` are asked for only when adding.
 */
function WebsiteList({ name, title, description, thing, fields, addFields = [], nameOf, column, empty }) {
  const { query, add, edit, show, remove, order } = useWebsiteList(name)
  const dialogs = useFormDialog({ add, edit, remove })
  const rows = query.data ?? []
  const failed = show.error ?? order.error

  const move = (index, by) => {
    const ids = rows.map((row) => row.id)
    const [id] = ids.splice(index, 1)
    ids.splice(index + by, 0, id)
    show.reset()
    order.mutate(ids)
  }

  const columns = [
    {
      label: 'Order',
      nowrap: true,
      render: (row) => {
        const index = rows.indexOf(row)
        return (
          <>
            <IconButton size="small" aria-label={`Move up: ${nameOf(row)}`} disabled={index === 0 || order.isPending} onClick={() => move(index, -1)}><ArrowUpwardOutlined fontSize="small" /></IconButton>
            <IconButton size="small" aria-label={`Move down: ${nameOf(row)}`} disabled={index === rows.length - 1 || order.isPending} onClick={() => move(index, 1)}><ArrowDownwardOutlined fontSize="small" /></IconButton>
          </>
        )
      },
    },
    column,
    { label: 'On the page', render: (row) => <StatusChip status={String(row.isActive)} meta={SHOWN} /> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => dialogs.open('edit', { title: `Change this ${thing}`, fields, initialValues: row, toPayload: (values) => ({ id: row.id, ...values }), submitLabel: 'Save' })}>Edit</Button>
          <Button
            size="small"
            color="inherit"
            loading={show.isPending && show.variables?.id === row.id}
            onClick={() => {
              order.reset()
              show.mutate({ id: row.id, isActive: !row.isActive })
            }}
          >
            {row.isActive ? 'Hide' : 'Show'}
          </Button>
          <Button size="small" color="error" onClick={() => dialogs.open('remove', { title: `Delete this ${thing}?`, text: `“${nameOf(row)}” can’t be brought back. To take it off the page for a while, hide it instead.`, fields: [], toPayload: () => ({ id: row.id }), submitLabel: 'Delete' })}>Delete</Button>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title={title}
        description={description}
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => dialogs.open('add', { title: `Add a ${thing}`, fields: [...fields, ...addFields], submitLabel: `Add ${thing}` })}>
            Add {thing}
          </Button>
        }
      />
      {failed && <Alert severity="error" sx={{ mb: 2 }}>{failed.message}</Alert>}
      <DataTable query={query} columns={columns} empty={empty} />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WebsiteList
