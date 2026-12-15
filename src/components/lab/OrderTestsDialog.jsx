import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { SAMPLE_TYPES } from '../../constants/lab.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useLabTests } from '../../hooks/useLab.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** One test at a time from the hospital's list. The first ones show as soon as the box is opened. */
function TestPicker({ chosenIds, onChoose }) {
  const [text, setText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const search = useDebouncedValue(text.trim())
  const { data, isFetching, error } = useLabTests({ active: true, pageSize: 20, ...(search && { search }) }, { enabled: isOpen })

  return (
    <Autocomplete
      value={null}
      blurOnSelect
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      inputValue={text}
      onInputChange={(event, next) => setText(next)}
      onChange={(event, test) => test && onChoose(test)}
      options={(data?.rows ?? []).filter((test) => !chosenIds.includes(test.id))}
      filterOptions={(options) => options}
      getOptionLabel={(test) => `${test.name} · ${SAMPLE_TYPES[test.sample]} · ${formatMoney(test.price)}`}
      getOptionKey={(test) => test.id}
      loading={isFetching}
      noOptionsText={error?.message ?? (search ? 'No test with this name' : 'No tests on the list yet. The lab or an admin adds them.')}
      renderInput={(params) => <TextField {...params} label="Add a test" />}
    />
  )
}

/** Choose tests to order. `children` goes above them (the desk picks a patient there); `canSubmit` can hold it back. */
function OrderTestsDialog({ title, mutation, toRequest, onClose, onSaved, canSubmit = true, noteLabel = 'Note for the lab', children }) {
  const [tests, setTests] = useState([])
  const [isUrgent, setIsUrgent] = useState(false)
  const [note, setNote] = useState('')

  const handleOrder = () =>
    mutation.mutate(toRequest({ testIds: tests.map((test) => test.id), isUrgent, note: note.trim() }), { onSuccess: onSaved })

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2 }}>
          {children}
          {tests.length > 0 && (
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {tests.map((test) => (
                <Box component="li" key={test.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5, borderBottom: `1px solid ${tokens.line}` }}>
                  <Typography sx={{ flex: 1 }}>{test.name}</Typography>
                  <Typography sx={{ fontWeight: 600 }}>{formatMoney(test.price)}</Typography>
                  <IconButton size="small" aria-label={`Remove ${test.name}`} onClick={() => setTests((current) => current.filter((item) => item !== test))}>
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
          <TestPicker key={tests.length} chosenIds={tests.map((test) => test.id)} onChoose={(test) => setTests((current) => [...current, test])} />
          <TextField label={noteLabel} value={note} onChange={(event) => setNote(event.target.value)} helperText="Optional" slotProps={{ htmlInput: { maxLength: 255 } }} />
          <FormControlLabel control={<Checkbox checked={isUrgent} onChange={(event) => setIsUrgent(event.target.checked)} />} label="Urgent" />
          {mutation.isError && <Alert severity="error">{mutation.error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>
          Not now
        </Button>
        <Button variant="contained" onClick={handleOrder} disabled={!tests.length || !canSubmit} loading={mutation.isPending}>
          Order {tests.length > 1 ? `${tests.length} tests` : 'test'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default OrderTestsDialog
