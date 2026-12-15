import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { describeVitals, VITALS_FIELDS } from '../../constants/visit.js'
import { useRecordVitals } from '../../hooks/useVisit.js'
import { formatTime } from '../../utils/hospitalTime.js'

/** The latest readings in full, earlier ones in a line. `canRecord` while the visit is open. */
function VitalsPanel({ appointmentId, vitals, canRecord }) {
  const [open, setOpen] = useState(false)
  const record = useRecordVitals()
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
            {latest.recordedBy}, {formatTime(latest.createdAt)}
          </Typography>
        </>
      )}
      {earlier.map((reading) => (
        <Typography key={reading.id} variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Earlier, {formatTime(reading.createdAt)}: {describeVitals(reading).map(([, text]) => text).join(', ')}
        </Typography>
      ))}
      {open && (
        <FormDialog
          title="Take readings"
          text={latest ? 'These replace the readings shown. The earlier ones stay on record.' : 'Leave out anything you did not measure.'}
          fields={VITALS_FIELDS}
          mutation={record}
          toPayload={(values) => ({ id: appointmentId, ...values })}
          submitLabel="Save readings"
          onClose={() => setOpen(false)}
          onSaved={() => setOpen(false)}
        />
      )}
    </Panel>
  )
}

export default VitalsPanel
