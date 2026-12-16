import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from './DataTable.jsx'
import PageHeader from './PageHeader.jsx'
import StatusChip from './StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { SETUP_STATUS } from '../../constants/billing.js'

/** A short list the admin adds to, edits, and turns on or off. `create`, `update` and `toggle` are its mutations, `editNote` what an edit leaves alone. `isPage`: the list is the whole page, and its title the page's. */
function SetupList({ isPage = false, title, description, addLabel, query, create, update, toggle, fields, newValues, editNote, columns, empty }) {
  const [dialog, setDialog] = useState(null) // { item } | null; item undefined = new
  const item = dialog?.item
  const itemId = item?.id

  const open = (next) => {
    create.reset()
    update.reset()
    setDialog(next)
  }

  const addButton = (
    <Button variant="contained" size={isPage ? 'large' : 'medium'} startIcon={<AddOutlined />} onClick={() => open({})}>
      {addLabel}
    </Button>
  )

  return (
    <Box component="section" sx={{ mb: 5 }}>
      {isPage ? (
        <PageHeader title={title} description={description} action={addButton} />
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <Box sx={{ maxWidth: 560 }}>
            <Typography variant="h3" component="h2">{title}</Typography>
            <Typography variant="body2" color="textSecondary">{description}</Typography>
          </Box>
          {addButton}
        </Box>
      )}
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={toggle.reset}>{toggle.error.message}</Alert>}
      <DataTable
        query={query}
        empty={empty}
        columns={[
          ...columns,
          { label: 'Status', render: (row) => <StatusChip status={String(row.isActive)} meta={SETUP_STATUS} /> },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: (row) => (
              <Box sx={{ display: 'inline-flex', gap: 1 }}>
                <Button size="small" variant="outlined" onClick={() => open({ item: row })}>Edit</Button>
                <Button
                  size="small"
                  color="inherit"
                  loading={toggle.isPending && toggle.variables?.id === row.id}
                  onClick={() => toggle.mutate({ id: row.id, isActive: !row.isActive })}
                >
                  {row.isActive ? 'Turn off' : 'Turn on'}
                </Button>
              </Box>
            ),
          },
        ]}
      />
      {dialog && (
        <FormDialog
          title={item ? `Edit ${item.name}` : addLabel}
          text={item ? editNote : undefined}
          fields={fields}
          initialValues={item ?? newValues}
          mutation={item ? update : create}
          toPayload={(values) => (itemId ? { id: itemId, ...values } : values)}
          submitLabel={item ? 'Save changes' : addLabel}
          onClose={() => setDialog(null)}
          onSaved={() => setDialog(null)}
        />
      )}
    </Box>
  )
}

export default SetupList
