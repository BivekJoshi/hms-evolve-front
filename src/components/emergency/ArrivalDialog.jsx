import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import SearchPicker from '../common/SearchPicker.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { arrivalFields, WHO, WHO_FIELDS } from '../../constants/emergency.js'
import { emergencyPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { describeArriving } from '../../helper/emergency.js'
import { useArrive, useArriving } from '../../hooks/useEmergency.js'
import { toMoment } from '../../utils/hospitalTime.js'

/** Somebody has arrived. `trip` is the ambulance they came in, if it was one of ours. */
function ArrivalDialog({ places, coming, trip, onClose, onSaved }) {
  const [requestKey] = useState(newRequestKey) // pressing again after a dropped connection is the same arrival
  const [who, setWho] = useState('KNOWN')
  const [patient, setPatient] = useState(trip?.patient ?? null)
  const arrive = useArrive()

  const toPayload = ({ name, gender, dateOfBirth, phone, address, roughAge, arrivedAt, tripId, ...values }) => ({
    ...values,
    requestKey,
    ...(tripId && values.cameBy === 'AMBULANCE' && { tripId: Number(tripId) }),
    ...(arrivedAt && { arrivedAt: toMoment(arrivedAt) }),
    ...(who === 'KNOWN' && { patientId: patient?.id }),
    ...(who === 'NEW' && { patient: { name, gender, dateOfBirth, phone, address } }),
    ...(who === 'UNKNOWN' && { unknown: { gender, ...(roughAge && { roughAge: Number(roughAge) }) } }),
  })

  return (
    <FormDialog
      title="Somebody has arrived"
      top={
        <Box sx={{ display: 'grid', gap: 2, pt: 1, mb: 1.5 }}>
          <ToggleButtonGroup exclusive fullWidth size="small" color="primary" value={who} onChange={(event, next) => next && setWho(next)} aria-label="Who came">
            {Object.entries(WHO).map(([key, label]) => <ToggleButton key={key} value={key}>{label}</ToggleButton>)}
          </ToggleButtonGroup>
          {who === 'KNOWN' && <SearchPicker label="Find the patient" value={patient} onChange={setPatient} useSearch={useArriving} getNote={describeArriving} required />}
        </Box>
      }
      text={who === 'UNKNOWN' ? 'They get a record at once. When you know who it is, everything written until then goes along.' : undefined}
      fields={[...WHO_FIELDS[who], ...arrivalFields(places, coming)]}
      initialValues={{ complaint: trip?.note, cameBy: trip ? 'AMBULANCE' : '', tripId: trip?.id }}
      mutation={arrive}
      toPayload={toPayload}
      submitLabel="Write down"
      onClose={onClose}
      onSaved={onSaved}
      errorAction={({ code, data }, sendAgain) => {
        if (data?.emergencyId) return <Button color="inherit" size="small" component={RouterLink} to={emergencyPath(data.emergencyId)}>Open</Button>
        if (!data?.patient) return undefined
        return (
          <>
            <Button color="inherit" size="small" onClick={() => sendAgain({ patient: undefined, patientId: data.patient.id })}>Use this patient</Button>
            {code === 'SAME_BIRTHDAY' && <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [code] })}>Somebody else</Button>}
          </>
        )
      }}
    />
  )
}

export default ArrivalDialog
