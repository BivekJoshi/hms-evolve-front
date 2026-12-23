import { Fragment, useId } from 'react'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormHelperText from '@mui/material/FormHelperText'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import ChoiceField from './ChoiceField.jsx'
import DateField from './DateField.jsx'
import FileField from './FileField.jsx'
import RichField from './RichField.jsx'

/** Number inputs are whole numbers from 1 unless the field sets `min` / `step`. */
function numberInputProps(field) {
  const step = field.step ?? 1
  return { min: field.min ?? 1, step, inputMode: Number.isInteger(step) ? 'numeric' : 'decimal' }
}

/**
 * Renders fields from config (constants/kyb.js, plans.js, booking.js): text,
 * email, tel, number, date, datetime-local, password, select, choice (a long list, found by typing), rich (a long text with bold words, headings, lists and links), checkbox or file, two
 * to a row on wider screens. `suggestions` are offered while typing. `full` fields span the row; `multiline` text fields grow from
 * `minRows`, and `maxLength` stops any text there. `wide` is for a form that has the whole page: three to a row there.
 * A birthday has `bothCalendars`, a date from a pack `englishFirst` (DateField).
 */
function FormFieldGrid({ fields, values, errors = {}, onChange, disabled = false, wide = false }) {
  const gridId = useId() // a page can have the same fields twice: each label must find its own
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', ...(wide && { lg: 'repeat(3, 1fr)' }) }, columnGap: 2, rowGap: 2.5 }}>
      {fields.map((field) => {
        const isSelect = field.type === 'select'
        const error = errors[field.name]
        const column = { gridColumn: field.full ? '1 / -1' : 'auto' }
        if (field.type === 'file') {
          return <FileField key={field.name} field={field} file={values[field.name]} error={error} disabled={disabled} onChange={(file) => onChange(field.name, file)} sx={column} />
        }
        if (field.type === 'choice') {
          return <ChoiceField key={field.name} field={field} value={values[field.name]} error={error} disabled={disabled} onChange={(value) => onChange(field.name, value)} sx={column} />
        }
        if (field.type === 'rich') {
          return <RichField key={field.name} id={`${gridId}-${field.name}`} field={field} value={values[field.name]} error={error} disabled={disabled} onChange={(value) => onChange(field.name, value)} sx={column} />
        }
        if (field.type === 'checkbox') {
          return (
            <Box key={field.name} sx={column}>
              <FormControlLabel
                control={<Checkbox name={field.name} checked={Boolean(values[field.name])} onChange={(event) => onChange(field.name, event.target.checked)} disabled={disabled} />}
                label={field.label}
              />
              {(error || field.hint) && <FormHelperText error={Boolean(error)} sx={{ mt: 0, ml: 4 }}>{error ? 'Tick this first' : field.hint}</FormHelperText>}
            </Box>
          )
        }
        if (field.type === 'date' || field.type === 'datetime-local') {
          return (
            <DateField
              key={field.name}
              id={`${gridId}-${field.name}`}
              name={field.name}
              label={field.label}
              type={field.type}
              required={field.required}
              disabled={disabled}
              min={field.min}
              max={field.max}
              bothCalendars={field.bothCalendars}
              englishFirst={field.englishFirst}
              value={values[field.name] ?? ''}
              onChange={(value) => onChange(field.name, value)}
              error={Boolean(error)}
              helperText={error || field.hint}
              fullWidth
              sx={column}
            />
          )
        }
        const listId = field.suggestions && `${gridId}-suggestions-${field.name}`
        const input = (
          <TextField
            key={field.name}
            id={`${gridId}-${field.name}`}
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
            sx={column}
            slotProps={{
              htmlInput: field.type === 'number' ? numberInputProps(field) : (listId && { list: listId }) || (field.maxLength && { maxLength: field.maxLength }),
              // It always shows something, so its label must stay out of the way.
              inputLabel: field.type === 'time' ? { shrink: true } : undefined,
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
        if (!listId) return input
        return (
          <Fragment key={field.name}>
            {input}
            <datalist id={listId}>
              {field.suggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </Fragment>
        )
      })}
    </Box>
  )
}

export default FormFieldGrid
