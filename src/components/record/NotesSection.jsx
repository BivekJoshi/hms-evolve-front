import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import EntryList from './EntryList.jsx'
import Section from './Section.jsx'
import StayNotes from '../admission/StayNotes.jsx'
import Columns from '../common/Columns.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import PrescriptionSheet from '../visit/PrescriptionSheet.jsx'
import { ADD_TO_NOTE_FIELDS, PATIENT_NOTE_FIELDS, PATIENT_NOTES } from '../../constants/record.js'
import { NURSING_NOTES } from '../../constants/wardChart.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'
import { tokens } from '../../theme/tokens.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

const signed = ({ writtenBy, createdAt }) => `${writtenBy}, ${formatPastMoment(createdAt)}`

/**
 * Everything written about the patient in words: notes made here, such as after a phone
 * call, the ward's, and for doctors what was written on visits and rounds.
 */
function NotesSection({ record, isDoctor, onPrint }) {
  const { patient, hospital } = record
  const query = useSection(patient.id, 'notes')
  const { ask, dialogs } = useSectionForms(patient.id, 'notes')

  const write = (title, fields, extra) => {
    const requestKey = newRequestKey()
    ask({
      title,
      text: `It can’t be changed afterwards, only added to.${isDoctor ? ' Only doctors see it.' : ''}`,
      fields,
      initialValues: { kind: 'PHONE' },
      change: (values) => ({ part: 'notes', values: { ...values, ...extra, requestKey } }),
      submitLabel: 'Save note',
    })
  }

  return (
    <Section query={query}>
      {({ notes, nursing, consultations }) => (
        <>
          <Columns
            sideWidth="minmax(0, 0.7fr)"
            side={
              <Panel title="Nursing notes" note="Written on the ward, in every stay">
                <EntryList empty="None yet." items={nursing.map((note) => ({ id: note.id, title: NURSING_NOTES[note.kind], lines: [note.text], by: signed(note) }))} />
              </Panel>
            }
          >
            <Panel title="Notes" note="Phone calls, talks, and what comes next" action={<Button size="small" variant="contained" onClick={() => write('Write a note', PATIENT_NOTE_FIELDS)}>Write a note</Button>}>
              <EntryList
                empty="Nothing written yet."
                items={notes.map((note) => ({
                  id: note.id,
                  title: PATIENT_NOTES[note.kind],
                  lines: [note.text],
                  by: `${signed(note)}${isDoctor && note.isNursing ? ' · nurse' : ''}`,
                  action: <Button size="small" color="inherit" onClick={() => write(`Add to the note of ${formatPastMoment(note.createdAt)}`, ADD_TO_NOTE_FIELDS, { addsToId: note.id })}>Add to it</Button>,
                  children: note.additions.map((added) => (
                    <Box key={added.id} sx={{ mt: 1, pl: 1.5, borderLeft: `3px solid ${tokens.amber}` }}>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{added.text}</Typography>
                      <Typography variant="body2" color="textSecondary">Added by {signed(added)}</Typography>
                    </Box>
                  )),
                }))}
              />
            </Panel>
            {isDoctor && (
              <StayNotes
                title="From visits and stays"
                notes={consultations}
                onPrint={(note) => onPrint(<PrescriptionSheet hospital={hospital} patient={patient} doctor={note.doctor} consultation={note} stay={note.admission} />)}
              />
            )}
          </Columns>
          <FormDialogs {...dialogs} />
        </>
      )}
    </Section>
  )
}

export default NotesSection
