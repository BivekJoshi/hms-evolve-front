import { useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { DAY_RATINGS } from '../../constants/hr.js'

/** What someone says about their day, as `{ text, blocker, rating }`. None of it has to be filled in. */
function ReportFields({ values, onChange, disabled }) {
  const ratingLabel = useId()
  const [isHeldUp, setIsHeldUp] = useState(Boolean(values.blocker))
  const set = (name) => (event) => onChange({ ...values, [name]: event.target.value })

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <div>
        <Typography id={ratingLabel} sx={{ fontWeight: 600, mb: 1 }}>How did the day go?</Typography>
        {/* Pressing the chosen one again takes it back. */}
        <ToggleButtonGroup exclusive fullWidth value={values.rating} onChange={(event, rating) => onChange({ ...values, rating })} disabled={disabled} aria-labelledby={ratingLabel}>
          {Object.entries(DAY_RATINGS).map(([rating, { label }]) => (
            <ToggleButton key={rating} value={rating} sx={{ px: 0.5 }}>{label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>
      <TextField
        label="What did you work on?"
        value={values.text}
        onChange={set('text')}
        disabled={disabled}
        multiline
        minRows={4}
        maxRows={12}
        fullWidth
        helperText="A few lines is plenty. Your admin reads this, so leave out patients’ names."
        slotProps={{ htmlInput: { maxLength: 4000 } }}
      />
      {isHeldUp && (
        <TextField
          label="What is holding you up?"
          value={values.blocker}
          onChange={set('blocker')}
          disabled={disabled}
          autoFocus={!values.blocker}
          multiline
          minRows={2}
          fullWidth
          helperText="What you are waiting for, and from whom. Your admin sees this first."
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
      )}
      {!isHeldUp && (
        <Button color="inherit" variant="outlined" onClick={() => setIsHeldUp(true)} disabled={disabled} sx={{ justifySelf: 'start' }}>
          Is something holding you up?
        </Button>
      )}
    </Box>
  )
}

export default ReportFields
