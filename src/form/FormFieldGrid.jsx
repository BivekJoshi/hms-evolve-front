import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

/** Date inputs always show something, so their label must stay out of the way. */
const isDate = (field) => field.type === 'date' || field.type === 'datetime-local'

/** Number inputs are whole numbers from 1 unless the field sets `min` / `step`. */
function numberInputProps(field) {
  const step = field.step ?? 1
  return { min: field.min ?? 1, step, inputMode: Number.isInteger(step) ? 'numeric' : 'decimal' }
}

/**
 * Renders fields from config (constants/kyb.js, plans.js, booking.js): text,
 * email, tel, number, date, datetime-local, password or select, two to a row on
 * wider screens. `full` fields span the row; `multiline` text fields grow from
 * `minRows`.
 */
function FormFieldGrid({ fields, values, errors = {}, onChange, disabled = false }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2, rowGap: 2.5 }}>
      {fields.map((field) => {
        const isSelect = field.type === 'select'
        const error = errors[field.name]
        return (
          <TextField
            key={field.name}
            id={`field-${field.name}`}
            name={field.name}
            label={field.label}
            required={field.required}
            disabled={disabled}
            // Set for someone else: the browser must not fill in this person's own.
            autoComplete={field.type === 'password' ? 'new-password' : undefined}
            select={isSelect}
            multiline={field.multiline}
            minRows={field.multiline ? field.minRows : undefined}
            type={isSelect ? undefined : field.type || 'text'}
            value={values[field.name] ?? ''}
            onChange={(event) => onChange(field.name, event.target.value)}
            error={Boolean(error)}
            helperText={error || field.hint}
            fullWidth
            sx={{ gridColumn: field.full ? '1 / -1' : 'auto' }}
            slotProps={{
              htmlInput: field.type === 'number' ? numberInputProps(field) : undefined,
              inputLabel: isDate(field) ? { shrink: true } : undefined,
            }}
          >
            {isSelect &&
              field.options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
          </TextField>
        )
      })}
    </Box>
  )
}

export default FormFieldGrid
