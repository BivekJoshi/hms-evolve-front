import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { NOTE_FIELDS } from '../../constants/hr.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const PINNED = { PINNED: { label: 'Pinned', color: 'info' } }

/** What someone writes down for themselves. `open` shows one of the page's forms: addNote, saveNote or deleteNote. */
function NotesPanel({ notes, open }) {
  const add = () => open('addNote', { title: 'Write a note', fields: NOTE_FIELDS, submitLabel: 'Save note' })
  const edit = (note) =>
    open('saveNote', { title: 'Edit note', fields: NOTE_FIELDS, initialValues: note, toPayload: (values) => ({ id: note.id, ...values }), submitLabel: 'Save note' })
  const remove = (note) =>
    open('deleteNote', { title: 'Delete this note?', text: 'It can’t be brought back.', fields: [], toPayload: () => ({ id: note.id }), submitLabel: 'Delete note' })

  return (
    <Panel title="My notes" note="Only you see these" action={<Button size="small" variant="outlined" onClick={add}>Write a note</Button>}>
      {notes.length === 0 && <Typography color="textSecondary">Nothing written down. What concerns a patient belongs in their record, where colleagues can read it.</Typography>}
      {notes.map((note) => (
        <Box key={note.id} sx={{ py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
          <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{note.text}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
            <Typography variant="body2" color="textSecondary">{formatMoment(note.updatedAt)}</Typography>
            {note.isPinned && <StatusChip status="PINNED" meta={PINNED} />}
            <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
              <Button size="small" color="inherit" onClick={() => edit(note)}>Edit</Button>
              <Button size="small" color="inherit" onClick={() => remove(note)}>Delete</Button>
            </Box>
          </Box>
        </Box>
      ))}
    </Panel>
  )
}

export default NotesPanel
