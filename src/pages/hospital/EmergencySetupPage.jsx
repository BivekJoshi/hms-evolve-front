import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import PriorityMark from '../../components/emergency/PriorityMark.jsx'
import { PRIORITIES } from '../../constants/emergency.js'
import { useEmergencySetup, useSaveEmergencySetup } from '../../hooks/useEmergency.js'

const toText = (value) => (value === null ? '' : String(value))
const toNumber = (text) => (text.trim() === '' ? null : Number(text))

function SetupForm({ setup }) {
  const [minutes, setMinutes] = useState(() => Object.fromEntries(Object.keys(PRIORITIES).map((key) => [key, toText(setup.minutes[key])])))
  const [fee, setFee] = useState(toText(setup.fee))
  const [places, setPlaces] = useState(setup.places.join('\n'))
  const save = useSaveEmergencySetup()

  const handleSubmit = (event) => {
    event.preventDefault()
    save.mutate({ minutes: Object.fromEntries(Object.entries(minutes).map(([key, text]) => [key, toNumber(text)])), fee: toNumber(fee), places: places.split('\n') })
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} onChange={save.isSuccess ? save.reset : undefined}>
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={
          <>
            <Panel title="What a visit costs">
              <TextField type="number" label="Fee for every emergency visit" value={fee} onChange={(event) => setFee(event.target.value)} helperText="Leave empty to charge each doctor’s own fee. Tests and services come on top." fullWidth slotProps={{ htmlInput: { min: 0, step: 0.01 } }} />
            </Panel>
            <Panel title="Beds and chairs">
              <TextField label="One on each line" multiline minRows={5} value={places} onChange={(event) => setPlaces(event.target.value)} helperText="Offered when you write down where a patient is" fullWidth />
            </Panel>
          </>
        }
      >
        <Panel title="How long a patient may wait for a doctor">
          <Typography color="textSecondary" sx={{ mb: 2 }}>In minutes from the arrival, as your doctors decide. Somebody who waits longer stands out on the board. Leave it empty and nobody of that colour is ever shown as overdue.</Typography>
          <Box sx={{ display: 'grid', gap: 2 }}>
            {Object.entries(PRIORITIES).map(([key, { label }]) => (
              <Box key={key} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 110px', sm: '190px 140px' }, gap: 2, alignItems: 'center' }}>
                <PriorityMark priority={Number(key)} withLabel />
                <TextField type="number" size="small" label="Minutes" value={minutes[key]} onChange={(event) => setMinutes((current) => ({ ...current, [key]: event.target.value }))} slotProps={{ htmlInput: { min: 0, 'aria-label': `Minutes for ${label}` } }} />
              </Box>
            ))}
          </Box>
        </Panel>
      </Columns>
      {save.isError && <Alert severity="error" sx={{ mt: 2.5 }}>{save.error.message}</Alert>}
      {save.isSuccess && <Alert severity="success" sx={{ mt: 2.5 }}>{save.data.message}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={save.isPending} sx={{ mt: 2.5 }}>Save</Button>
    </Box>
  )
}

/** The hospital's own rules for its emergency department. */
function EmergencySetupPage() {
  const { data: setup, isPending, error } = useEmergencySetup()
  return (
    <Box>
      <PageHeader title="Emergency" description="How long patients may wait, what a visit costs, and where they lie." />
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {setup && <SetupForm setup={setup} />}
    </Box>
  )
}

export default EmergencySetupPage
