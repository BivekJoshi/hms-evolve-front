import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import SearchPicker from '../common/SearchPicker.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { WHO, WHO_FIELDS } from '../../constants/emergency.js'
import { describeArriving } from '../../helper/emergency.js'
import { useArriving, useIdentify } from '../../hooks/useEmergency.js'

const REASON = [{ name: 'reason', label: 'How do you know', required: true, full: true, hint: 'For example, his brother showed the citizenship card' }]

/** Who an unknown patient is: somebody with a record here already, or a new name on the one they got. */
function IdentifyDialog({ visit, onClose, onSaved }) {
  const [who, setWho] = useState('KNOWN')
  const [patient, setPatient] = useState(null)
  const identify = useIdentify()
  const { id } = visit
  const { isUnknown, photoAt } = visit.patient // or somebody has given them a name since

  return (
    <FormDialog
      title={isUnknown ? `Who is “${visit.patient.name}”?` : `Another record of ${visit.patient.name}`}
      top={
        <Box sx={{ display: 'grid', gap: 2, pt: 1, mb: 1.5 }}>
          {isUnknown && (
            <ToggleButtonGroup exclusive fullWidth size="small" color="primary" value={who} onChange={(event, next) => next && setWho(next)} aria-label="Whether they have a record">
              {['KNOWN', 'NEW'].map((key) => <ToggleButton key={key} value={key}>{WHO[key]}</ToggleButton>)}
            </ToggleButtonGroup>
          )}
          {who === 'KNOWN' && (
            <>
              <SearchPicker label="Find the patient" value={patient} onChange={setPatient} useSearch={useArriving} getNote={describeArriving} required />
              <Alert severity="warning">Everything written here so far moves to that record. This can’t be undone, so be sure it is the same person.{photoAt && ' A photo that is there already stays, and the one taken here is not shown any more.'}</Alert>
            </>
          )}
        </Box>
      }
      fields={who === 'KNOWN' ? REASON : WHO_FIELDS.NEW}
      initialValues={{ gender: visit.patient.gender }}
      mutation={identify}
      toPayload={({ reason, ...details }) => (who === 'KNOWN' ? { id, patientId: patient?.id, reason } : { id, patient: details })}
      submitLabel={who === 'KNOWN' ? 'Move to this record' : 'Save'}
      onClose={onClose}
      onSaved={onSaved}
      errorAction={({ code, data }, sendAgain) => {
        if (code === 'DIFFERENT') return <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [code] })}>It is the same person</Button>
        if (!data?.patient) return undefined
        return (
          <>
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                identify.reset()
                setPatient(data.patient)
                setWho('KNOWN')
              }}
            >
              It is this patient
            </Button>
            {code === 'SAME_BIRTHDAY' && <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [code] })}>Somebody else</Button>}
          </>
        )
      }}
    />
  )
}

export default IdentifyDialog
