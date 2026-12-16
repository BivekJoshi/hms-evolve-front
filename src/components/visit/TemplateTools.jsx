import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import PageLoader from '../common/PageLoader.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { TEMPLATE_FIELDS } from '../../constants/visit.js'
import { describeTemplate } from '../../helper/prescribing.js'
import { useDeleteTemplate, useSaveTemplate, useTemplates } from '../../hooks/usePrescribing.js'
import { tokens } from '../../theme/tokens.js'

/** Choose one to start from. */
function TemplateList({ onUse, onClose }) {
  const { data: templates, isPending, error } = useTemplates(true)
  const remove = useDeleteTemplate()
  const [deletingId, setDeletingId] = useState(null) // asked once more before it goes
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Templates</DialogTitle>
      <DialogContent>
        {isPending && <PageLoader />}
        {(error ?? remove.error) && <Alert severity="error" sx={{ mb: 1.5 }}>{(error ?? remove.error).message}</Alert>}
        {templates?.length === 0 && <Typography color="textSecondary">None yet. Write your notes, then choose “Save as template”.</Typography>}
        {templates?.map((template) => (
          <Box key={template.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', py: 1.5, borderTop: `1px solid ${tokens.line}` }}>
            <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700 }}>{template.name}</Typography>
              {describeTemplate(template).map((text) => <Typography key={text} variant="body2" color="textSecondary">{text}</Typography>)}
              {(!template.isMine || template.isShared) && <Typography variant="body2" color="textSecondary">{template.isMine ? 'Shared with the other doctors' : `From ${template.owner}`}</Typography>}
            </Box>
            {template.isMine && (
              <Button
                size="small"
                color="error"
                loading={remove.isPending && deletingId === template.id}
                onClick={() => (deletingId === template.id ? remove.mutate(template.id) : setDeletingId(template.id))}
              >
                {deletingId === template.id ? 'Really delete' : 'Delete'}
              </Button>
            )}
            <Button size="small" variant="contained" onClick={() => onUse(template)} aria-label={`Use ${template.name}`}>Use</Button>
          </Box>
        ))}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}

/** Start from a template, or keep what is written as one. `payload` is the note as it would be saved. */
function TemplateTools({ payload, onUse }) {
  const [open, setOpen] = useState(null) // 'list' | 'save'
  const save = useSaveTemplate()
  const { followUpOn: _followUpOn, ...content } = payload
  const isEmpty = content.medicines.length === 0 && !Object.values({ ...content, medicines: '' }).some((text) => text.trim())

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      <Button size="small" color="inherit" disabled={isEmpty} onClick={() => { save.reset(); setOpen('save') }}>Save as template</Button>
      <Button size="small" variant="outlined" onClick={() => setOpen('list')}>Use a template</Button>
      {open === 'list' && <TemplateList onClose={() => setOpen(null)} onUse={(template) => { onUse(template); setOpen(null) }} />}
      {open === 'save' && (
        <FormDialog
          title="Save as template"
          text="Your notes and medicines as they are now. Take out first what is only about this patient."
          fields={TEMPLATE_FIELDS}
          mutation={save}
          toPayload={(values) => ({ ...content, ...values })}
          submitLabel="Save template"
          errorAction={(error, sendAgain) => error.code === 'SAME_NAME' && <Button color="inherit" size="small" onClick={() => sendAgain({ replace: true })}>Replace</Button>}
          onClose={() => setOpen(null)}
          onSaved={() => setOpen(null)}
        />
      )}
    </Box>
  )
}

export default TemplateTools
