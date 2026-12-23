import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { fullName, MEDICINE_FORMS } from '../../constants/pharmacy.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useMedicines } from '../../hooks/usePharmacy.js'

/** Why this medicine can't be chosen here, or null. */
function refusal(medicine, hasPrescription, givesControlled) {
  if (medicine.saleRule === 'CONTROLLED' && !givesControlled) return hasPrescription ? 'Controlled' : 'Controlled: needs a prescription'
  if (medicine.saleRule === 'PRESCRIPTION' && !hasPrescription) return 'Needs a prescription'
  return medicine.available ? null : 'Out of stock'
}

/**
 * Find a medicine to give out. Ones that can't be given stay in the list, with the reason. `forOrdering`: to buy more of it, so any will do.
 * `givesControlled`: for a prescription that may be for a controlled one.
 */
function MedicinePicker({ value, onChange, label = 'Find a medicine', hasPrescription = false, givesControlled = false, forOrdering = false, initialText = '' }) {
  const refuse = (medicine) => (forOrdering ? null : refusal(medicine, hasPrescription, givesControlled))
  const [text, setText] = useState(value ? fullName(value) : initialText)
  const [isOpen, setIsOpen] = useState(false) // a name filled in beforehand is looked up once someone uses the box
  const typed = useDebouncedValue(text.trim())
  const search = value && typed === fullName(value) ? '' : typed // typing over a chosen one looks for another
  const searching = isOpen && search !== ''
  const { data, isFetching } = useMedicines({ search, active: true, pageSize: 10 }, { enabled: searching })

  return (
    <Autocomplete
      size="small"
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      value={value}
      onChange={(event, medicine) => onChange(medicine)}
      inputValue={text}
      clearOnBlur={false}
      onInputChange={(event, next, reason) => {
        // With nothing chosen the component resets the text to blank as it appears,
        // which would throw away the name the doctor wrote.
        if (reason !== 'reset' || next !== '') setText(next)
      }}
      options={searching ? (data?.rows ?? []) : []}
      filterOptions={(options) => options}
      getOptionLabel={fullName}
      getOptionKey={(medicine) => medicine.id}
      getOptionDisabled={(medicine) => refuse(medicine) !== null}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      loading={searching && isFetching}
      noOptionsText={searching ? 'Not in the medicine list' : 'Type a name'}
      renderOption={({ key, ...props }, medicine) => (
        <Box component="li" key={key} {...props}>
          <Box>
            {fullName(medicine)}
            <Typography variant="body2" color="textSecondary">
              {MEDICINE_FORMS[medicine.form]} · {refuse(medicine) ?? `${medicine.available} in stock`}
            </Typography>
          </Box>
        </Box>
      )}
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  )
}

export default MedicinePicker
