import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Typography from '@mui/material/Typography'
import PageLoader from '../common/PageLoader.jsx'
import PatientPhoto from '../common/PatientPhoto.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { NOBODY, toWitness } from '../../constants/pharmacy.js'
import { checkedDoseFields, DOSE_FIELDS } from '../../constants/wardChart.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useRecordMedicine, useWardChart } from '../../hooks/useWardChart.js'
import { tokens } from '../../theme/tokens.js'
import { describeAge, formatPastDay, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

/** Whom it is for, to hold against the wristband before anything is given. */
function RightPatient({ patient }) {
  const facts = [`No. ${patient.patientNo}`, patient.dateOfBirth && `born ${formatPastDay(patient.dateOfBirth)}`, describeAge(patient)]
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, mb: 2, borderRadius: '8px', bgcolor: tokens.wash }}>
      <PatientPhoto patient={patient} size={88} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="textSecondary">Check that this is</Typography>
        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', overflowWrap: 'anywhere' }}>{patient.name}</Typography>
        <Typography variant="body2">{facts.filter(Boolean).join(' · ')}</Typography>
      </Box>
    </Box>
  )
}

/** One dose given, held back or refused. `medicine` is a row of `chart.medicines`. */
export function DoseDialog({ chart, medicine, patient, onClose, onSaved }) {
  const record = useRecordMedicine()
  const [requestKey] = useState(newRequestKey)
  const [startedAt] = useState(toLocalInput)
  const [answers, setAnswers] = useState({}) // to what the server asked so far: there can be two questions
  const insist = (sendAgain, answer) => {
    setAnswers({ ...answers, ...answer })
    sendAgain({ ...answers, ...answer })
  }

  return (
    <FormDialog
      title={medicine.name}
      top={<RightPatient patient={patient} />}
      text={
        [
          medicine.stop && 'The doctor has stopped this medicine. Record only what was given before that.',
          medicine.isHighAlert && 'High-alert medicine: a colleague checks the medicine, the dose and the patient before it is given.',
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
      fields={medicine.isHighAlert ? checkedDoseFields(chart.checkers) : DOSE_FIELDS}
      initialValues={{ outcome: 'GIVEN', dose: medicine.dose ?? '', givenAt: startedAt }}
      mutation={record}
      toPayload={({ givenAt, witnessId, witnessPassword, ...values }) => ({
        id: chart.admissionId,
        prescribedId: medicine.id,
        requestKey,
        givenAt: toMoment(givenAt),
        ...values,
        ...(witnessId === NOBODY ? { notChecked: true } : toWitness({ witnessId, witnessPassword })),
        ...answers,
      })}
      submitLabel="Record"
      // Given within the last hour, or an allergy the doctor may not know of: the server asks, and the nurse may insist.
      errorAction={({ code }, sendAgain) =>
        (code === 'GIVEN_RECENTLY' && (
          <Button color="inherit" size="small" onClick={() => insist(sendAgain, { again: true })}>
            Give again
          </Button>
        )) ||
        (code === 'ALLERGY_MATCH' && (
          <Button color="inherit" size="small" onClick={() => insist(sendAgain, { anyway: [code] })}>
            The doctor was asked
          </Button>
        ))
      }
      onClose={onClose}
      onSaved={onSaved}
    />
  )
}

/** The same from the ward's list: the chart is read first, as a colleague may have given it by now. */
function RecordDose({ admissionId, prescribedId, patient, onClose, onSaved }) {
  const { data: chart, error } = useWardChart(admissionId)
  const medicine = chart?.medicines.find((row) => row.id === prescribedId)
  if (medicine) return <DoseDialog chart={chart} medicine={medicine} patient={patient} onClose={onClose} onSaved={onSaved} />
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogContent>{error || chart ? <Alert severity="error">{error?.message ?? 'This medicine is not on the chart any more.'}</Alert> : <PageLoader />}</DialogContent>
    </Dialog>
  )
}

export default RecordDose
