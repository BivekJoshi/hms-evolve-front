import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import MedicineNameField from './MedicineNameField.jsx'
import { FREQUENCIES } from '../../constants/visit.js'
import { newMedicine } from '../../helper/consultation.js'
import { tokens } from '../../theme/tokens.js'

/** The medicines, in the order they will be printed. Rows left empty are dropped on saving. */
function PrescriptionEditor({ medicines, onChange, showMissing }) {
  const edit = (key, change) => onChange(medicines.map((row) => (row.key === key ? { ...row, ...change } : row)))

  const field = (row, index, name, label, props) => (
    <TextField
      size="small"
      label={label}
      value={row[name]}
      onChange={(event) => edit(row.key, { [name]: event.target.value })}
      slotProps={{ htmlInput: { 'aria-label': `${label}, medicine ${index + 1}` } }}
      {...props}
    />
  )

  return (
    <Box>
      {medicines.map((row, index) => (
        <Box
          key={row.key}
          sx={{
            display: 'grid',
            // "How often" gets the room to show "Three times a day" in full: a dose must be readable.
            gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1.7fr 1fr 0.8fr' },
            gap: 1,
            py: 1.5,
            borderTop: `1px solid ${tokens.line}`,
          }}
        >
          <Box sx={{ gridColumn: '1 / -1', display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <MedicineNameField row={row} index={index} onChange={(change) => edit(row.key, change)} error={showMissing && !row.name.trim()} />
            <IconButton onClick={() => onChange(medicines.filter((item) => item.key !== row.key))} aria-label={`Remove medicine ${index + 1}`}>
              <DeleteOutlined fontSize="small" />
            </IconButton>
          </Box>
          {field(row, index, 'dose', 'Dose')}
          <Autocomplete
            freeSolo
            sx={{ order: { xs: 1, sm: 0 }, gridColumn: { xs: '1 / -1', sm: 'auto' } }}
            size="small"
            options={FREQUENCIES}
            inputValue={row.frequency}
            onInputChange={(event, value) => edit(row.key, { frequency: value })}
            renderInput={(params) => <TextField {...params} label="How often" />}
          />
          {field(row, index, 'duration', 'For how long')}
          {field(row, index, 'quantity', 'Quantity', { type: 'number', sx: { gridColumn: { xs: '1 / -1', sm: 'auto' } } })}
          {field(row, index, 'instructions', 'Instructions', {
            placeholder: 'For example, after food',
            sx: { gridColumn: '1 / -1', order: { xs: 2, sm: 0 } },
          })}
        </Box>
      ))}
      {medicines.length === 0 && <Typography color="text.secondary" sx={{ mb: 1 }}>No medicines.</Typography>}
      <Button size="small" startIcon={<AddOutlined />} onClick={() => onChange([...medicines, newMedicine()])}>
        Add medicine
      </Button>
    </Box>
  )
}

export default PrescriptionEditor
