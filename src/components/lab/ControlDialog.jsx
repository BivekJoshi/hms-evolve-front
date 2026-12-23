import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { useLabTests } from '../../hooks/useLab.js'
import { useCreateControl } from '../../hooks/useLabSafety.js'
import { tokens } from '../../theme/tokens.js'

const FIELDS = [
  { name: 'name', label: 'Name', required: true, full: true, hint: 'For example, Chemistry level 1' },
  { name: 'lotNo', label: 'Lot number', required: true },
  { name: 'expiresOn', label: 'Expiry date', type: 'date', englishFirst: true, required: true },
]

let lastKey = 0
const newRow = () => {
  lastKey += 1
  return { key: lastKey, part: null, mean: '', sd: '' }
}

/** A new control, with what its leaflet says it should measure. A new lot is a new control: `from` fills in the one it follows. */
function ControlDialog({ from, onClose, onSaved }) {
  const [values, setValues] = useState(() => ({ name: from?.name ?? '', lotNo: '', expiresOn: '' }))
  const [rows, setRows] = useState(() =>
    from ? from.targets.map((target) => ({ ...newRow(), part: { testId: target.test.id, partName: target.partName, label: `${target.test.name}: ${target.partName}`, unit: target.unit } })) : [newRow()],
  )
  const { data: tests } = useLabTests({ active: true, pageSize: 100 })
  const create = useCreateControl()
  const parts = (tests?.rows ?? []).flatMap((test) =>
    test.parts.filter((part) => !part.isText).map((part) => ({ testId: test.id, partName: part.name, label: test.name === part.name ? test.name : `${test.name}: ${part.name}`, unit: part.unit })),
  )
  const ready = values.name.trim() && values.lotNo.trim() && values.expiresOn && rows.every((row) => row.part && row.mean !== '' && Number(row.sd) > 0)
  const edit = (key, change) => setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)))

  const save = () =>
    create.mutate({ ...values, targets: rows.map(({ part, mean, sd }) => ({ testId: part.testId, partName: part.partName, mean, sd })) }, { onSuccess: onSaved })

  return (
    <Dialog open onClose={create.isPending ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{from ? `New lot of ${from.name}` : 'Add a control'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <FormFieldGrid fields={FIELDS} values={values} onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))} disabled={create.isPending} />
        </Box>
        <Typography variant="h3" component="h2" sx={{ mt: 3 }}>What it should measure</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 1.5 }}>The mean and the standard deviation (SD) are in the leaflet of this lot.</Typography>
        {rows.map((row, index) => (
          <Box key={row.key} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr auto', sm: '2fr 1fr 1fr auto' }, gap: 1.5, alignItems: 'start', py: 1.5, borderTop: `1px solid ${tokens.line}` }}>
            <Autocomplete
              size="small"
              options={parts}
              value={row.part}
              onChange={(event, part) => edit(row.key, { part })}
              getOptionKey={(part) => `${part.testId} ${part.partName}`}
              isOptionEqualToValue={(a, b) => a.testId === b.testId && a.partName === b.partName}
              renderInput={(params) => <TextField {...params} label="Test" />}
              sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
            />
            <TextField size="small" type="number" label={row.part?.unit ? `Mean (${row.part.unit})` : 'Mean'} value={row.mean} onChange={(event) => edit(row.key, { mean: event.target.value })} slotProps={{ htmlInput: { step: 'any', 'aria-label': `Mean, line ${index + 1}` } }} />
            <TextField size="small" type="number" label="SD" value={row.sd} onChange={(event) => edit(row.key, { sd: event.target.value })} slotProps={{ htmlInput: { step: 'any', min: 0, 'aria-label': `SD, line ${index + 1}` } }} />
            <IconButton onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))} disabled={rows.length === 1} aria-label={`Remove line ${index + 1}`}>
              <DeleteOutlined fontSize="small" />
            </IconButton>
          </Box>
        ))}
        <Button size="small" startIcon={<AddOutlined />} onClick={() => setRows((current) => [...current, newRow()])}>Add another test</Button>
        {create.isError && <Alert severity="error" sx={{ mt: 2 }}>{create.error.message}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={create.isPending}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={!ready} loading={create.isPending}>Add control</Button>
      </DialogActions>
    </Dialog>
  )
}

export default ControlDialog
