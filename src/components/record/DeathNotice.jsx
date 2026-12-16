import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { DEATH_PLACES, REASON_FIELDS } from '../../constants/record.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** That the patient has died. The ward sees how; `canChange` is for doctors. */
function DeathNotice({ diedAt, death, canChange, ask, onPrint }) {
  const takeBack = () =>
    ask({
      title: 'Take this death off the record?',
      text: 'Only if it was written in the wrong record. Appointments and operations cancelled with it have to be booked again.',
      fields: REASON_FIELDS,
      change: (values) => ({ part: 'death/cancel', values }),
      submitLabel: 'Take off the record',
    })

  return (
    <Alert
      severity="info"
      sx={{ mb: 2.5 }}
      action={
        death && (
          <>
            <Button color="inherit" size="small" onClick={() => onPrint(death)}>Print</Button>
            {canChange && <Button color="inherit" size="small" onClick={takeBack}>Mistake</Button>}
          </>
        )
      }
    >
      <strong>Died {formatPastMoment(diedAt)}.</strong>{' '}
      {death && [`${DEATH_PLACES[death.place]}. ${death.cause}`, death.isPoliceCase && 'The police have to be told', death.toldTo && `Told: ${death.toldTo}`, death.note, `Written by ${death.recordedBy}`].filter(Boolean).join('. ')}
    </Alert>
  )
}

export default DeathNotice
