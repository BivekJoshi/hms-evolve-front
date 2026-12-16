import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import UnsavedGuard from '../common/UnsavedGuard.jsx'
import { describeFlag, describeRange } from '../../constants/lab.js'
import { isCritical, isFarOff, judge, readNumber } from '../../helper/labRange.js'
import { useSaveResults } from '../../hooks/useLab.js'
import { tokens } from '../../theme/tokens.js'

const startingValues = (tests) =>
  Object.fromEntries(
    tests.map((test) => [test.id, Object.fromEntries(test.parts.map((part) => [part.position, test.report?.results.find((row) => row.position === part.position)?.value ?? '']))]),
  )

const isWrong = (part, value) => value.trim() !== '' && !part.isText && !readNumber(value)

/**
 * Enter the results of `tests`. Nobody checks them after this, so before saving
 * they are shown once more, with anything unlikely pointed out. With a single
 * test that has results already (`isCorrection`), it asks for a reason; so it does
 * while a test's control is off or hasn't been run.
 */
function ResultsForm({ orderId, tests, isCorrection = false, onSaved, onCancel }) {
  const [values, setValues] = useState(() => startingValues(tests))
  const [start] = useState(() => JSON.stringify(values))
  const [reason, setReason] = useState('')
  const [controlReason, setControlReason] = useState('')
  const [checking, setChecking] = useState(false)
  const save = useSaveResults()
  const hasChanges = JSON.stringify(values) !== start && !save.isSuccess

  const filled = tests
    .map((test) => {
      const typed = test.parts.map((part) => ({ part, value: values[test.id][part.position].trim() }))
      return { test, rows: typed.filter((row) => row.value), empty: typed.filter((row) => !row.value).map((row) => row.part.name) }
    })
    .filter(({ rows }) => rows.length > 0)
  const hasMistake = tests.some((test) => test.parts.some((part) => isWrong(part, values[test.id][part.position])))
  const needsControl = filled.some(({ test }) => test.controlProblem)
  const ready = filled.length > 0 && !hasMistake && (!isCorrection || reason.trim() !== '') && (!needsControl || controlReason.trim() !== '')
  const criticalRows = filled.flatMap(({ rows }) => rows.filter(({ part, value }) => isCritical(value, part)))

  const setValue = (testId, position, value) =>
    setValues((current) => ({ ...current, [testId]: { ...current[testId], [position]: value } }))

  const handleSave = () =>
    save.mutate(
      {
        id: orderId,
        ...(needsControl && { controlReason: controlReason.trim() }),
        tests: filled.map(({ test }) => ({ id: test.id, values: values[test.id], ...(isCorrection && { version: test.report.version, reason: reason.trim() }) })),
      },
      { onSuccess: onSaved, onSettled: () => setChecking(false) },
    )

  return (
    <Box>
      {tests.map((test) => (
        <Box key={test.id} sx={{ mb: 3 }}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{test.name}</Typography>
          {test.outsideLab && <Typography variant="body2" color="textSecondary" sx={{ mt: -1, mb: 1.5 }}>Measured by {test.outsideLab}</Typography>}
          {test.controlProblem && <Alert severity="warning" sx={{ mb: 2 }}>{test.controlProblem}</Alert>}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            {test.parts.map((part) => {
              const value = values[test.id][part.position]
              const flag = describeFlag(judge(value, part), isCritical(value, part))
              const wrong = isWrong(part, value)
              return (
                <TextField
                  key={part.position}
                  size="small"
                  label={part.unit ? `${part.name} (${part.unit})` : part.name}
                  value={value}
                  onChange={(event) => setValue(test.id, part.position, event.target.value)}
                  error={wrong || (value.trim() !== '' && Boolean(flag))}
                  helperText={wrong ? 'Enter a number, such as 12.5 or <0.1' : `Normal: ${describeRange(part)}${value.trim() && flag ? ` · ${flag}` : ''}`}
                  autoComplete="off"
                  slotProps={{ htmlInput: { maxLength: 255, inputMode: part.isText ? undefined : 'decimal' } }}
                />
              )
            })}
          </Box>
        </Box>
      ))}
      {needsControl && (
        <TextField label="Why these results can be trusted all the same" value={controlReason} onChange={(event) => setControlReason(event.target.value)} required fullWidth size="small" sx={{ mb: 2 }} helperText="Because of the control. The doctor sees this with the results." slotProps={{ htmlInput: { maxLength: 255 } }} />
      )}
      {isCorrection && (
        <TextField label="Why is it corrected?" value={reason} onChange={(event) => setReason(event.target.value)} required fullWidth size="small" sx={{ mb: 2 }} helperText="The earlier result stays on record, marked as replaced" slotProps={{ htmlInput: { maxLength: 255 } }} />
      )}
      {save.isError && <Alert severity="error" sx={{ mb: 2 }}>{save.error.message}</Alert>}
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <Button variant="contained" size="large" onClick={() => setChecking(true)} disabled={!ready}>
          Check and save
        </Button>
        {onCancel && <Button color="inherit" onClick={onCancel}>Cancel</Button>}
      </Box>

      <Dialog open={checking} onClose={save.isPending ? undefined : () => setChecking(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Is everything typed correctly?</DialogTitle>
        <DialogContent>
          <Typography color="textSecondary" sx={{ mb: 2 }}>The doctor sees these results as soon as you save.</Typography>
          {criticalRows.length > 0 && <Alert severity="error" sx={{ mb: 2 }}>Critical: {criticalRows.map(({ part, value }) => `${part.name} ${value} ${part.unit}`.trim()).join(', ')}. The doctor is told at once. Phone them as well if nobody answers.</Alert>}
          {filled.map(({ test, rows, empty }) => (
            <Box key={test.id} sx={{ mb: 2 }}>
              <Typography sx={{ fontWeight: 700 }}>{test.name}</Typography>
              {rows.map(({ part, value }) => {
                const flag = describeFlag(judge(value, part), isCritical(value, part))
                return (
                  <Box key={part.position} sx={{ py: 0.75, borderTop: `1px solid ${tokens.line}` }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      <span>{part.name}</span>
                      <Typography component="span" sx={{ fontWeight: 700, color: flag ? 'error.main' : undefined }}>
                        {value} {part.unit}
                        {flag && ` · ${flag}`}
                      </Typography>
                    </Box>
                    {isFarOff(value, part) && <Alert severity="warning" sx={{ mt: 0.5 }}>Very far from normal ({describeRange(part)}). Check the decimal point.</Alert>}
                  </Box>
                )
              })}
              {empty.length > 0 && <Typography variant="body2" color="textSecondary">Left empty: {empty.join(', ')}</Typography>}
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => setChecking(false)} disabled={save.isPending}>
            Go back
          </Button>
          <Button variant="contained" onClick={handleSave} loading={save.isPending}>
            Save results
          </Button>
        </DialogActions>
      </Dialog>
      {/* A correction can be open beside the form for other tests, which then has the guard. */}
      {!isCorrection && <UnsavedGuard hasChanges={hasChanges} />}
    </Box>
  )
}

export default ResultsForm
