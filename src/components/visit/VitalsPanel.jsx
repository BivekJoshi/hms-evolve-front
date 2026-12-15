import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { describeVitals, VITALS_FIELDS } from '../../constants/visit.js'
import { formatDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/** During a stay readings go back days, so the day is said unless it is today. */
const moment = (value) => (hospitalDay(value) === hospitalDay() ? formatTime(value) : `${formatDay(value)}, ${formatTime(value)}`)

/** The latest readings in full, earlier ones in a line. `record` saves new ones to the visit or stay `id`. */
function VitalsPanel({ id, vitals, canRecord, record }) {
  const [open, setOpen] = useState(false)
  const [latest, ...earlier] = vitals

  return (
    <Panel
      title="Readings"
      action={
        canRecord && (
          <Button
            size="small"
            variant={latest ? 'outlined' : 'contained'}
            onClick={() => {
              record.reset()
              setOpen(true)
            }}
          >
            {latest ? 'Take again' : 'Take readings'}
          </Button>
        )
      }
    >
      {!latest && <Typography color="text.secondary">None taken.</Typography>}
      {latest && (
        <>
          <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
            {describeVitals(latest).map(([label, text]) => (
              <Box key={label}>
                <Typography component="dt" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{label}</Typography>
                <Typography component="dd" sx={{ m: 0, fontWeight: 700, fontSize: '1.1rem' }}>{text}</Typography>
              </Box>
            ))}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            {latest.recordedBy}, {moment(latest.createdAt)}
          </Typography>
        </>
      )}
      {earlier.map((reading) => (
        <Typography key={reading.id} variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {moment(reading.createdAt)}: {describeVitals(reading).map(([, text]) => text).join(', ')}
        </Typography>
      ))}
      {open && (
        <FormDialog
          title="Take readings"
          text={latest ? 'These replace the readings shown. The earlier ones stay on record.' : 'Leave out anything you did not measure.'}
          fields={VITALS_FIELDS}
          mutation={record}
          toPayload={(values) => ({ id, ...values })}
          submitLabel="Save readings"
          onClose={() => setOpen(false)}
          onSaved={() => setOpen(false)}
        />
      )}
    </Panel>
  )
}

export default VitalsPanel
