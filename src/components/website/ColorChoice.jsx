import { useState } from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CheckOutlined from '@mui/icons-material/CheckOutlined'
import { contrast } from '../../theme/palette.js'
import { tokens } from '../../theme/tokens.js'

const isColor = (text) => /^#[0-9a-f]{6}$/i.test(text)
const markOn = (color) => (contrast(color, '#FFFFFF') > 3 ? '#FFFFFF' : '#14232B')

/** One of a few colours, or one's own: from the colour chooser, or typed as on a letterhead's order ("#0B5D4B"). */
function ColorChoice({ label, note, value, colors, onChange }) {
  const [typed, setTyped] = useState(null) // while it is no colour yet
  const type = (text) => {
    const color = (text.startsWith('#') ? text : `#${text}`).trim().toUpperCase()
    if (isColor(color)) onChange(color)
    setTyped(isColor(color) ? null : text)
  }
  const choose = (color) => {
    setTyped(null)
    onChange(color.toUpperCase())
  }

  return (
    <Box role="group" aria-label={label}>
      <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1.25 }}>
        {colors.map(([color, name]) => (
          <ButtonBase key={color} aria-pressed={color === value} aria-label={name} title={name} onClick={() => choose(color)} sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: color, color: markOn(color), ...(color === value && { outline: `2px solid ${tokens.ink}`, outlineOffset: 2 }) }}>
            {color === value && <CheckOutlined fontSize="small" />}
          </ButtonBase>
        ))}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Box component="input" type="color" aria-label={`${label}: choose your own`} value={value.toLowerCase()} onChange={({ target }) => choose(target.value)} sx={{ width: 48, height: 40, p: 0.5, border: `1px solid ${tokens.lineStrong}`, borderRadius: 2, bgcolor: tokens.surface, cursor: 'pointer' }} />
        <TextField
          label="Your own"
          value={typed ?? value}
          onChange={({ target }) => type(target.value)}
          onBlur={() => setTyped(null)}
          error={typed !== null && typed.replace('#', '').length >= 6}
          helperText={note}
          slotProps={{ htmlInput: { maxLength: 7, spellCheck: false, 'aria-label': `${label} as a code` } }}
          sx={{ flex: 1 }}
        />
      </Box>
    </Box>
  )
}

export default ColorChoice
