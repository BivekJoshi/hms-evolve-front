import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from './DataTable.jsx'
import StatusChip from './StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { SETUP_STATUS } from '../../constants/billing.js'

/** A short list the admin adds to, edits, and turns on or off. `create`, `update` and `toggle` are its mutations, `editNote` what an edit leaves alone. */
function SetupList({ title, description, addLabel, query, create, update, toggle, fields, newValues, editNote, columns, empty }) {
  const [dialog, setDialog] = useState(null) // { item } | null; item undefined = new
  const item = dialog?.item
  const itemId = item?.id

  const open = (next) => {
    create.reset()
    update.reset()
    setDialog(next)
  }

  return (
    <Box component="section" sx={{ mb: 5 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ maxWidth: 560 }}>
          {title && <Typography variant="h3" component="h2">{title}</Typography>}
          <Typography variant="body2" color="text.secondary">{description}</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => open({})}>
          {addLabel}
        </Button>
      </Box>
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
