import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'

const LEVELS = [
  { level: 'STOP', severity: 'error', variant: 'filled', title: 'Life-threatening allergy. This can’t be prescribed:' },
  { level: 'REASON', severity: 'error', title: 'Look at this before you go on:' },
  { level: 'NOTE', severity: 'info', title: 'Twice the same?' },
]

/** What is wrong, or may be, with the medicines above, and the doctor's reason to go on all the same. */
function PrescriptionWarnings({ warnings, reason, onReason, isMissing }) {
  if (!warnings.length) return null
  return (
    <Box sx={{ display: 'grid', gap: 1.5 }} aria-live="polite">
      {LEVELS.map(({ level, severity, variant, title }) => {
        const texts = warnings.filter((warning) => warning.level === level).map((warning) => warning.text)
        return (
          texts.length > 0 && (
            <Alert key={level} severity={severity} variant={variant}>
              <strong>{title}</strong>
              {texts.map((text) => <Box key={text}>{text}</Box>)}
            </Alert>
          )
        )
      })}
      {warnings.some((warning) => warning.level === 'REASON') && (
        <TextField
          label="Why it is right all the same"
          required
          value={reason}
          onChange={(event) => onReason(event.target.value)}
          error={isMissing}
          helperText={isMissing ? 'Write this, or change the prescription' : 'The pharmacist sees it, and it stays on the record'}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
      )}
    </Box>
  )
}

export default PrescriptionWarnings
