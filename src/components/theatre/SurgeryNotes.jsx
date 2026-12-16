import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { describeNote, noteFields, SURGERY_NOTES } from '../../constants/theatre.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

function Note({ note, isReplaced }) {
  return (
    <Box sx={isReplaced ? { mt: 2, pt: 2, borderTop: `1px solid ${tokens.line}`, color: 'text.secondary' } : undefined}>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
        {isReplaced && 'Replaced. '}
        {note.writtenBy}, {formatMoment(note.createdAt)}
        {note.reason && `. Corrected: ${note.reason}`}
      </Typography>
      <Box component="dl" sx={{ m: 0, display: 'grid', gap: 1.25 }}>
        {describeNote(note).map(([label, text]) => (
          <div key={label}>
            <Typography component="dt" variant="body2" color="textSecondary">{label}</Typography>
            <Typography component="dd" sx={{ m: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{text}</Typography>
          </div>
        ))}
      </Box>
    </Box>
  )
}

/** The operation note and the anaesthetic record. `dialogs` opens the form (hooks/useFormDialog.js); without `canWrite` they are only read. */
function SurgeryNotes({ surgery, canWrite, dialogs }) {
  return Object.entries(SURGERY_NOTES).map(([kind, { title }]) => {
    const [latest, ...replaced] = surgery.notes.filter((note) => note.kind === kind)
    const isTime = kind === 'OPERATION' ? surgery.begunAt : surgery.inRoomAt
    if (!latest && !isTime) return null

    const write = () =>
      dialogs.open('note', {
        title: latest ? `Correct the ${title.toLowerCase()}` : title,
        fields: noteFields(kind, latest),
        initialValues: latest?.details,
        toPayload: (values) => ({ ...values, asaClass: values.asaClass ? Number(values.asaClass) : null, id: surgery.id, kind, version: latest?.version }),
        submitLabel: 'Save note',
      })

    return (
      <Panel key={kind} title={title} action={canWrite && <Button size="small" variant={latest ? 'text' : 'contained'} onClick={write}>{latest ? 'Correct' : 'Write'}</Button>}>
        {!latest && <Typography color="textSecondary">Not written yet.</Typography>}
        {latest && <Note note={latest} />}
        {replaced.map((note) => <Note key={note.id} note={note} isReplaced />)}
      </Panel>
    )
  })
}

export default SurgeryNotes
