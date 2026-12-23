import { useState } from 'react'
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
import Refusal from '../booking/Refusal.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/**
 * Order lab tests or X-rays and scans. `Picker` finds one to add, `idsField` is what
 * the request calls them, and `noun` is `[one, many]` for the button. `children` goes
 * above them (the desk picks a patient there); `canSubmit` can hold it back.
 */
function OrderDialog({ title, Picker, idsField, noun, mutation, toRequest, onClose, onSaved, canSubmit = true, noteLabel, noteLength = 255, children }) {
  const [items, setItems] = useState([])
  const [isUrgent, setIsUrgent] = useState(false)
  const [note, setNote] = useState('')
  const [one, many] = noun

  const handleOrder = (anyway) =>
    mutation.mutate(toRequest({ [idsField]: items.map((item) => item.id), isUrgent, note: note.trim(), ...(anyway && { anyway }) }), { onSuccess: onSaved })
  const changeItems = (change) => {
    mutation.reset() // "Order again" was only about the list as it was
    setItems(change)
  }

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2 }}>
          {children}
          {items.length > 0 && (
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {items.map((item) => (
                <Box component="li" key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5, borderBottom: `1px solid ${tokens.line}` }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography>{item.name}</Typography>
                    {item.preparation && <Typography variant="body2" color="textSecondary">{item.preparation}</Typography>}
                  </Box>
                  <Typography sx={{ fontWeight: 600 }}>{formatMoney(item.price)}</Typography>
                  <IconButton size="small" aria-label={`Remove ${item.name}`} onClick={() => changeItems((current) => current.filter((other) => other !== item))}>
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
          <Picker key={items.length} chosenIds={items.map((item) => item.id)} onChoose={(item) => changeItems((current) => [...current, item])} />
          <TextField label={noteLabel} value={note} onChange={(event) => setNote(event.target.value)} helperText="Optional" multiline={noteLength > 255} slotProps={{ htmlInput: { maxLength: noteLength } }} />
          <FormControlLabel control={<Checkbox checked={isUrgent} onChange={(event) => setIsUrgent(event.target.checked)} />} label="Urgent" />
          <Refusal mutation={mutation} labels={ANYWAY.ORDER} onAnyway={handleOrder} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>
          Not now
        </Button>
        <Button variant="contained" onClick={() => handleOrder()} disabled={!items.length || !canSubmit} loading={mutation.isPending}>
          Order {items.length > 1 ? `${items.length} ${many}` : one}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default OrderDialog
