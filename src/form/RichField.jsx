import { useRef } from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import FormatBoldOutlined from '@mui/icons-material/FormatBoldOutlined'
import FormatListBulletedOutlined from '@mui/icons-material/FormatListBulletedOutlined'
import LinkOutlined from '@mui/icons-material/LinkOutlined'
import TitleOutlined from '@mui/icons-material/TitleOutlined'
import { markText } from '../helper/richText.js'

const MARKS = [
  { kind: 'bold', label: 'Bold', icon: FormatBoldOutlined },
  { kind: 'heading', label: 'Heading', icon: TitleOutlined },
  { kind: 'list', label: 'List', icon: FormatListBulletedOutlined },
  { kind: 'link', label: 'Link', icon: LinkOutlined },
]

/** A long text for the web page, with buttons that put its simple marks around what is selected (helper/richText.js). */
function RichField({ id, field, value, error, disabled, onChange, sx }) {
  const input = useRef(null)

  const mark = (kind) => {
    const area = input.current
    const { from, to, text, select } = markText(area.value, area.selectionStart, area.selectionEnd, kind)
    area.focus()
    area.setSelectionRange(from, to)
    document.execCommand('insertText', false, text) // like typing it: Ctrl+Z takes it back
    area.setSelectionRange(...select)
  }

  return (
    <Box sx={sx}>
      <Box role="group" aria-label={`Marks for ${field.label}`} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.25, mb: 0.5 }}>
        {MARKS.map(({ kind, label, icon: Icon }) => (
          <Tooltip key={kind} title={label}>
            <span>
              <IconButton size="small" aria-label={label} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={() => mark(kind)} sx={{ color: 'text.secondary' }}><Icon fontSize="small" /></IconButton>
            </span>
          </Tooltip>
        ))}
      </Box>
      <TextField
        id={id}
        inputRef={input}
        name={field.name}
        label={field.label}
        required={field.required}
        disabled={disabled}
        multiline
        minRows={field.minRows}
        value={value ?? ''}
        onChange={({ target }) => onChange(target.value)}
        error={Boolean(error)}
        helperText={error || field.hint}
        fullWidth
        slotProps={{ htmlInput: { maxLength: field.maxLength } }}
      />
    </Box>
  )
}

export default RichField
