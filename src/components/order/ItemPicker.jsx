import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'

/**
 * One thing at a time from a list of the hospital's. `useItems(params, { enabled })`
 * reads the list; the first ones show as soon as the box is opened. `describe(item)`
 * is its line, `emptyText` what to say while the list has nothing on it.
 */
function ItemPicker({ label, useItems, describe, emptyText, chosenIds, onChoose }) {
  const [text, setText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const search = useDebouncedValue(text.trim())
  const { data, isFetching, error } = useItems({ active: true, pageSize: 20, ...(search && { search }) }, { enabled: isOpen })

  return (
    <Autocomplete
      value={null}
      blurOnSelect
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      inputValue={text}
      onInputChange={(event, next) => setText(next)}
      onChange={(event, item) => item && onChoose(item)}
      options={(data?.rows ?? []).filter((item) => !chosenIds.includes(item.id))}
      filterOptions={(options) => options}
      getOptionLabel={describe}
      getOptionKey={(item) => item.id}
      loading={isFetching}
      noOptionsText={error?.message ?? (search ? 'Nothing with this name' : emptyText)}
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  )
}

export default ItemPicker
