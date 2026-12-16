import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import Panel from '../common/Panel.jsx'
import { CHECK_STEPS } from '../../constants/theatre.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** One part as it was recorded: why something was not confirmed, and on asking all that was. */
function Recorded({ check }) {
  const [isOpen, setIsOpen] = useState(false)
  const missed = check.items.filter((item) => !item.confirmed)
  const shown = isOpen ? check.items : missed

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: shown.length ? 1 : 0 }}>
        <Typography color="textSecondary">{missed.length === 0 ? `All ${check.items.length} lines confirmed` : `${check.items.length - missed.length} of ${check.items.length} lines confirmed`}</Typography>
        <Button size="small" aria-expanded={isOpen} sx={{ mr: -1 }} onClick={() => setIsOpen((current) => !current)}>{isOpen ? 'Show less' : 'Show all'}</Button>
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 0.75 }}>
        {shown.map(({ key, text, confirmed }) => (
          <Box component="li" key={key} sx={{ display: 'flex', gap: 1, color: confirmed ? undefined : 'error.main', fontWeight: confirmed ? 400 : 600 }}>
            {confirmed ? <CheckOutlined titleAccess="Confirmed" sx={{ fontSize: 20, mt: 0.25, color: 'primary.main' }} /> : <CloseOutlined titleAccess="Not confirmed" sx={{ fontSize: 20, mt: 0.25 }} />}
            <span>{text}</span>
          </Box>
        ))}
      </Box>
      {check.note && <Typography sx={{ mt: 1.25, whiteSpace: 'pre-line' }}>{check.note}</Typography>}
    </Box>
  )
}

/** The part to read out now. Nothing is ticked beforehand: each line is to be said aloud. */
function ReadOut({ surgeryId, step, items, submitLabel, change }) {
  const [confirmed, setConfirmed] = useState([])
  const [note, setNote] = useState('')
  const [asked, setAsked] = useState(false)
  const open = items.length - confirmed.length
  const needsNote = asked && open > 0 && !note.trim()

  const handleSubmit = (event) => {
    event.preventDefault()
    setAsked(true)
    if (open > 0 && !note.trim()) return
    change.mutate({ id: surgeryId, step, confirmed, note })
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit}>
      <Box sx={{ display: 'grid', gap: 0.5, mb: 2 }}>
        {items.map(({ key, text }) => (
          <FormControlLabel
            key={key}
            sx={{ mr: 0, alignItems: 'flex-start', '& .MuiFormControlLabel-label': { pt: 1 } }}
            label={text}
            control={
              <Checkbox
                checked={confirmed.includes(key)}
                onChange={(event) => setConfirmed((current) => (event.target.checked ? [...current, key] : current.filter((other) => other !== key)))}
              />
            }
          />
        ))}
      </Box>
      <TextField
        label={open > 0 && confirmed.length > 0 ? 'Why something is not confirmed' : 'Note'}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        error={needsNote}
        helperText={needsNote ? `${open === 1 ? 'One line is' : `${open} lines are`} not confirmed. Write why, or tick ${open === 1 ? 'it' : 'them'}.` : undefined}
        multiline
        fullWidth
        sx={{ mb: 2 }}
      />
      {change.isError && <Alert severity="error" sx={{ mb: 2 }}>{change.error.message}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={change.isPending}>{submitLabel}</Button>
    </Box>
  )
}

/** The safety checklist: what has been read out, what is to be read now, and what comes later. */
function Checklist({ surgery, canWork, change }) {
  const next = surgery.status === 'PLANNED' || surgery.status === 'IN_THEATRE' ? CHECK_STEPS[surgery.checks.length]?.step : null

  return CHECK_STEPS.map(({ step, title, when, submitLabel }) => {
    const check = surgery.checks.find((item) => item.step === step)
    const isNow = step === next
    if (!check && surgery.status === 'CANCELLED') return null
    return (
      <Box key={step} sx={isNow && canWork ? { '& > section': { borderColor: 'primary.main', boxShadow: `inset 3px 0 0 ${tokens.ward}` } } : undefined}>
        <Panel title={title} note={check ? `${check.createdBy}, ${formatMoment(check.createdAt)}` : when}>
          {check && <Recorded check={check} />}
          {!check && isNow && canWork && <ReadOut surgeryId={surgery.id} step={step} items={surgery.checklist[step]} submitLabel={submitLabel} change={change} />}
          {!check && !(isNow && canWork) && <Typography color="textSecondary">Not yet.</Typography>}
        </Panel>
      </Box>
    )
  })
}

export default Checklist
