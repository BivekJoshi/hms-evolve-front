import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Facts from './Facts.jsx'
import StatusChip from '../common/StatusChip.jsx'
import EntryList from '../record/EntryList.jsx'
import { ANOTHER_BABY_FIELD, BABY_NOTES, BABY_SEXES, REGISTER_BABY_FIELDS, THIS_BABY_FIELD } from '../../constants/maternity.js'
import { patientPath } from '../../constants/routes.js'
import { addBabyNote, babyFacts } from '../../helper/baby.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

const LIFE = { STILLBORN: { label: 'Stillborn', color: 'default' }, DIED: { label: 'Died', color: 'default' } }

export function BabyNotes({ notes }) {
  return (
    <EntryList
      empty="No notes yet."
      items={notes.map((note) => ({ id: note.id, title: [BABY_NOTES[note.kind], note.weight && `${note.weight} g`].filter(Boolean).join(', '), lines: [note.text], by: `${note.writtenBy}, ${formatPastMoment(note.createdAt)}` }))}
    />
  )
}

const ASKED = { SAME_BIRTHDAY: [ANOTHER_BABY_FIELD], OTHER_PHONE: [THIS_BABY_FIELD] }
const registerPayload = ({ name, patientNo, isAnother, isSure }) =>
  patientNo ? { patientNo, ...(isSure && { anyway: ['OTHER_PHONE'] }) } : { name, ...(isAnother && { anyway: ['SAME_BIRTHDAY'] }) }

/** One baby on the mother's page. `offeredName` is what it could be registered as. `ask` is left out for a birth that no longer counts. */
function Baby({ baby, offeredName, isOnly, ask }) {
  const { patient } = baby
  const register = () =>
    ask({
      title: 'Register the baby as a patient',
      text: 'The baby gets a page and a number of its own, with the mother’s phone and address.',
      fields: REGISTER_BABY_FIELDS,
      initialValues: { name: offeredName },
      moreFields: ({ code }) => ASKED[code],
      change: (values) => ({ part: `babies/${baby.id}/register`, values: registerPayload(values) }),
      submitLabel: 'Register',
    })

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
        <Typography sx={{ fontWeight: 600 }}>{[!isOnly && `Baby ${baby.babyNo}`, BABY_SEXES[baby.sex]].filter(Boolean).join(', ')}</Typography>
        {!baby.isAlive && <StatusChip status="STILLBORN" meta={LIFE} />}
        {patient?.diedAt && <StatusChip status="DIED" meta={LIFE} />}
      </Box>
      {patient && <Typography variant="body2" color="textSecondary" sx={{ mb: 1, overflowWrap: 'anywhere' }}>Patient {patient.patientNo}, {patient.name}</Typography>}
      <Facts facts={babyFacts(baby)} />
      {baby.condition && <Typography sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{baby.condition}</Typography>}
      {ask && baby.isAlive && (
        <>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1.5 }}>
            {!patient && <Button size="small" variant="contained" onClick={register}>Register as a patient</Button>}
            {patient?.canOpen && (
              <>
                <Button size="small" variant="outlined" component={RouterLink} to={patientPath(patient.id)}>Open the baby’s page</Button>
                <Button size="small" color="inherit" component={RouterLink} to={patientPath(patient.id, 'vaccinations')}>Vaccinations</Button>
              </>
            )}
            {baby.isNewborn && <Button size="small" color="inherit" onClick={() => addBabyNote(ask, baby)}>Add a note</Button>}
          </Box>
          <BabyNotes notes={baby.notes} />
        </>
      )}
      {!ask && baby.notes.length > 0 && <Box sx={{ mt: 1.5 }}><BabyNotes notes={baby.notes} /></Box>}
    </Box>
  )
}

export default Baby
