import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'

/**
 * Choose one record by typing part of its name; opened empty, it offers the first few.
 * `useSearch(params, options)` is the list's hook, `params` narrows it, and `getNote`
 * gives a second line.
 */
function SearchPicker({ label, value, onChange, useSearch, params, getLabel = (row) => row.name, getNote, error, required, size, disabled }) {
  const [text, setText] = useState(value ? getLabel(value) : '')
  const [isOpen, setIsOpen] = useState(false)
  const typed = useDebouncedValue(text.trim())
  const search = value && typed === getLabel(value) ? '' : typed
  const { data, isFetching } = useSearch({ ...params, pageSize: 20, ...(search && { search }) }, { enabled: isOpen })

  return (
    <Autocomplete
      size={size}
      disabled={disabled}
      open={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      value={value}
      onChange={(event, next) => onChange(next)}
      inputValue={text}
      onInputChange={(event, next) => setText(next)}
      options={data?.rows ?? []}
      filterOptions={(options) => options}
      getOptionLabel={getLabel}
      getOptionKey={(row) => row.id}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      loading={isFetching}
      noOptionsText={search ? 'Nothing matches' : 'None yet'}
      renderOption={({ key, ...props }, row) => (
        <Box component="li" key={key} {...props}>
          <Box>
            {getLabel(row)}
            {getNote?.(row) && <Typography variant="body2" color="textSecondary">{getNote(row)}</Typography>}
          </Box>
        </Box>
      )}
      renderInput={(inputProps) => <TextField {...inputProps} label={label} required={required} error={Boolean(error)} helperText={error} />}
    />
  )
}

export default SearchPicker
