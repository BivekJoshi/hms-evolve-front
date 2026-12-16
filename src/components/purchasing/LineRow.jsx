import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/**
 * One medicine of an order or a delivery: its name, what is typed about it, and what it
 * comes to. `fields` are `{ name, label, type?, min?, step?, width }`. In one line on a
 * wide screen, wrapped on a phone.
 */
function LineRow({ title, note, fields, values, onChange, amount, action, onRemove }) {
  return (
    <Box component="li" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, py: 1.5, borderTop: `1px solid ${tokens.line}` }}>
      <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{title}</Typography>
        {note && <Typography variant="body2" color="textSecondary">{note}</Typography>}
        {action}
      </Box>
      {fields.map(({ name, label, type = 'number', min = 0, step = 1, width = 110 }) => (
        <TextField
          key={name}
          size="small"
          label={label}
          type={type}
          value={values[name]}
          onChange={(event) => onChange(name, event.target.value)}
          sx={{ flex: { xs: `1 1 ${width}px`, md: `0 0 ${width}px` } }}
          slotProps={{ htmlInput: type === 'number' ? { min, step } : undefined, inputLabel: type === 'date' ? { shrink: true } : undefined }}
        />
      ))}
      <Typography sx={{ flex: { xs: '1 1 auto', md: '0 0 130px' }, textAlign: 'right', fontWeight: 700, whiteSpace: 'nowrap' }}>{formatMoney(amount)}</Typography>
      <IconButton aria-label={`Remove ${title}`} onClick={onRemove} disabled={!onRemove} sx={{ visibility: onRemove ? 'visible' : 'hidden' }}>
        <DeleteOutlined />
      </IconButton>
    </Box>
  )
}

export default LineRow
