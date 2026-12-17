import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Collapse from '@mui/material/Collapse'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import MoveButtons from './MoveButtons.jsx'
import SectionFields from './SectionFields.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { copyOf, GROUNDS, newSection, SECTIONS } from '../../constants/siteSections.js'
import { tokens } from '../../theme/tokens.js'

const MOST = 30
const COMMON = [
  { name: 'title', label: 'Title', maxLength: 150, hint: 'Left empty, the section has none' },
  { name: 'ground', label: 'Behind it', type: 'select', options: GROUNDS },
]

/** One section: its head names it, and opens what is written in it. */
function SectionCard({ sections, index, isOpen, onToggle, onChange, onRemove }) {
  const section = sections[index]
  const { label, hint, icon: Icon, isFilled } = SECTIONS[section.type]
  const name = section.title || label
  const set = (field, value) => onChange(sections.map((other, at) => (at === index ? { ...other, [field]: value } : other)))

  return (
    <Paper variant="outlined" component="section" aria-label={name} sx={{ borderColor: tokens.line }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pr: 1 }}>
        <ButtonBase onClick={onToggle} aria-expanded={isOpen} sx={{ flex: 1, minWidth: 0, justifyContent: 'flex-start', gap: 1.5, p: 1.75, textAlign: 'left', borderRadius: 3 }}>
          <Icon sx={{ color: 'primary.main' }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{name}</Typography>
            <Typography variant="body2" color="textSecondary">{section.title ? label : hint}{section.items && `, ${section.items.length}`}</Typography>
          </Box>
          <ExpandMoreOutlined sx={{ ml: 'auto', color: 'text.secondary', transition: 'transform 150ms ease', transform: isOpen ? 'rotate(180deg)' : 'none' }} />
        </ButtonBase>
        <Tooltip title="Copy">
          <IconButton size="small" aria-label={`Copy: ${name}`} disabled={sections.length >= MOST} onClick={() => onChange(sections.toSpliced(index + 1, 0, copyOf(section)))}><ContentCopyOutlined fontSize="small" /></IconButton>
        </Tooltip>
        <MoveButtons rows={sections} index={index} name={name} onChange={onChange} onRemove={onRemove} />
      </Box>
      <Collapse in={isOpen} unmountOnExit>
        <Box sx={{ display: 'grid', gap: 2.5, p: 2, pt: 1 }}>
          <FormFieldGrid fields={COMMON} values={section} onChange={set} />
          {isFilled && <Typography variant="body2" color="textSecondary">This section fills itself in, and is always up to date.</Typography>}
          <SectionFields section={section} onChange={set} />
        </Box>
      </Collapse>
    </Paper>
  )
}

/** Which kind to add. The front page has its own doctors, news, testimonials and contact already: `isHome` leaves those out. */
function AddDialog({ isHome, onAdd, onClose }) {
  const kinds = Object.entries(SECTIONS).filter(([, { isFilled }]) => !isHome || !isFilled)
  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Add a section</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 1.25, p: 0.5 }}>
          {kinds.map(([type, { label, hint, icon: Icon }]) => (
            <ButtonBase key={type} onClick={() => onAdd(type)} sx={{ justifyContent: 'flex-start', alignItems: 'flex-start', gap: 1.5, p: 1.75, textAlign: 'left', borderRadius: 2, border: `1px solid ${tokens.line}`, '&:hover': { borderColor: 'primary.main', bgcolor: tokens.wash } }}>
              <Icon sx={{ color: 'primary.main' }} />
              <Box>
                <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
                <Typography variant="body2" color="textSecondary">{hint}</Typography>
              </Box>
            </ButtonBase>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}><Button color="inherit" onClick={onClose}>Cancel</Button></DialogActions>
    </Dialog>
  )
}

/** The sections of a page, one open at a time. `onChange` gets them as they then are. */
function SectionEditor({ sections, isHome, onChange }) {
  const [openKey, setOpenKey] = useState(sections.length === 1 ? sections[0].key : null)
  const [isAdding, setIsAdding] = useState(false)
  const [removed, setRemoved] = useState(null) // { section, index, rest }: the one just deleted. It can be put back while nothing else has changed.

  const remove = (index) => {
    const rest = sections.toSpliced(index, 1)
    setRemoved({ section: sections[index], index, rest })
    onChange(rest)
  }
  const add = (type) => {
    const section = newSection(type)
    onChange([...sections, section])
    setOpenKey(section.key)
    setIsAdding(false)
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
      {sections.length === 0 && <Typography color="textSecondary" sx={{ py: 5, textAlign: 'center', border: `1px dashed ${tokens.lineStrong}`, borderRadius: 3 }}>Nothing on this page yet. Add its first section.</Typography>}
      {sections.map((section, index) => (
        <SectionCard key={section.key} sections={sections} index={index} isOpen={section.key === openKey} onToggle={() => setOpenKey(section.key === openKey ? null : section.key)} onChange={onChange} onRemove={() => remove(index)} />
      ))}
      <Button variant="outlined" size="large" startIcon={<AddOutlined />} disabled={sections.length >= MOST} onClick={() => setIsAdding(true)} sx={{ justifySelf: 'start' }}>Add a section</Button>
      {isAdding && <AddDialog isHome={isHome} onAdd={add} onClose={() => setIsAdding(false)} />}
      {removed?.rest === sections && (
        <Snackbar key={removed.section.key} open autoHideDuration={10000} onClose={(event, reason) => reason !== 'clickaway' && setRemoved(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
          <Alert severity="info" variant="filled" action={<Button color="inherit" size="small" onClick={() => onChange(sections.toSpliced(removed.index, 0, removed.section))}>Put it back</Button>}>“{removed.section.title || SECTIONS[removed.section.type].label}” deleted</Alert>
        </Snackbar>
      )}
    </Box>
  )
}

export default SectionEditor
