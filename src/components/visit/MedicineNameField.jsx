import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { fullName, MEDICINE_FORMS } from '../../constants/pharmacy.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useMedicines } from '../../hooks/usePharmacy.js'

const stockText = (available) => (available ? `${available} in the pharmacy` : 'Not in stock here')

/**
 * A medicine's name while prescribing: pick it from the hospital's list, or write
 * any other. Changing the text of a picked one makes it a written one again, so
 * the name on paper and the medicine it points to never disagree.
 */
function MedicineNameField({ row, index, onChange, error }) {
  const [isOpen, setIsOpen] = useState(false) // names in a saved draft are not looked up until someone edits them
  const search = useDebouncedValue(row.name.trim())
  const searching = isOpen && search.length > 1 && !row.medicineId
  const { data } = useMedicines({ search, active: true, pageSize: 8 }, { enabled: searching })

  return (
    <Autocomplete
      freeSolo
      fullWidth
      size="small"
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      options={searching ? (data?.rows ?? []) : []}
      filterOptions={(options) => options}
      getOptionLabel={(option) => (typeof option === 'string' ? option : fullName(option))}
      getOptionKey={(option) => option.id}
      value={null}
      inputValue={row.name}
      onInputChange={(event, name, reason) => {
        if (reason === 'input' || reason === 'clear') onChange({ name, medicineId: null, available: undefined })
      }}
      onChange={(event, option) => {
        if (option && typeof option === 'object') onChange({ name: fullName(option), medicineId: option.id, available: option.available })
      }}
      renderOption={({ key, ...props }, option) => (
        <Box component="li" key={key} {...props}>
          <Box>
            {fullName(option)}
            <Typography variant="body2" color="text.secondary">
              {MEDICINE_FORMS[option.form]} · {stockText(option.available)}
            </Typography>
          </Box>
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={`Medicine ${index + 1}, with strength`}
          error={error}
          helperText={error ? 'Enter the medicine, or remove this row' : row.available === undefined ? undefined : stockText(row.available)}
        />
      )}
    />
  )
}

export default MedicineNameField
