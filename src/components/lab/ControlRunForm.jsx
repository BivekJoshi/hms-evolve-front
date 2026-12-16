import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Panel from '../common/Panel.jsx'
import { controlStatus, VERDICTS } from '../../constants/labSafety.js'
import { useRunControl } from '../../hooks/useLabSafety.js'

const SEVERITY = { OUT: 'error', WARNING: 'warning' }

/** What the analyser or the kit says for the control today. Saved, it is judged at once. */
function ControlRunForm({ control }) {
  const [values, setValues] = useState({})
  const [note, setNote] = useState('')
  const run = useRunControl()
  const isEmpty = !Object.values(values).some((value) => value !== '')
  const { id, targets } = control

  const save = (event) => {
    event.preventDefault()
    run.mutate(
      { id, values, note },
      {
        onSuccess: () => {
          setValues({})
          setNote('')
        },
      },
    )
  }
  const worst = run.isSuccess ? controlStatus({ ...run.data.control, isDue: false }) : null

  return (
    <Panel title="Write down a run" note="Parts you leave empty were not measured.">
      <Box component="form" onSubmit={save} sx={{ display: 'grid', gap: 2 }}>
        {targets.map((target) => (
          <TextField
            key={target.id}
            size="small"
            type="number"
            label={`${target.partName}${target.unit && ` (${target.unit})`}`}
            value={values[target.id] ?? ''}
            onChange={(event) => setValues((current) => ({ ...current, [target.id]: event.target.value }))}
            helperText={`Should be ${target.mean}, give or take ${target.sd}`}
            slotProps={{ htmlInput: { step: 'any' } }}
          />
        ))}
        <TextField size="small" label="Note" value={note} onChange={(event) => setNote(event.target.value)} helperText="For example, New reagent, or what you put right" slotProps={{ htmlInput: { maxLength: 255 } }} />
        {run.isError && <Alert severity="error">{run.error.message}</Alert>}
        {worst && isEmpty && (
          <Alert severity={SEVERITY[worst] ?? 'success'}>
            {worst === 'OUT' ? 'The control is off. Find out why, put it right and run it again before you enter results of patients.' : worst === 'WARNING' ? `${VERDICTS.WARNING.label}: further from the mean than usual. Run it once more.` : 'The control is fine.'}
          </Alert>
        )}
        <Button type="submit" variant="contained" disabled={isEmpty} loading={run.isPending}>Save run</Button>
      </Box>
    </Panel>
  )
}

export default ControlRunForm
