import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'

/** A long list to choose one from by typing. Options may have a `group`, and come in the order of their groups. */
function ChoiceField({ field, value, error, disabled, onChange, sx }) {
  return (
    <Autocomplete
      options={field.options}
      groupBy={field.options.some((option) => option.group) ? (option) => option.group : undefined}
      value={field.options.find((option) => option.value === value) ?? null}
      onChange={(event, option) => onChange(option?.value ?? '')}
      getOptionKey={(option) => option.value}
      disabled={disabled}
      sx={sx}
      renderInput={(inputProps) => <TextField {...inputProps} name={field.name} label={field.label} required={field.required} error={Boolean(error)} helperText={error || field.hint} />}
    />
  )
}

export default ChoiceField
