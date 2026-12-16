import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { newPart } from '../../helper/labTest.js'
import { tokens } from '../../theme/tokens.js'

const GROUPS = [
  ['men', 'Men'],
  ['women', 'Women'],
  ['child', 'Children under 14'],
]

/** What a test measures, and what is normal for whom. A range left blank means results are not judged. */
function TestPartsEditor({ parts, onChange }) {
  const edit = (key, change) => onChange(parts.map((part) => (part.key === key ? { ...part, ...change } : part)))

  return (
    <Box>
      {parts.map((part, index) => {
        const field = (name, label, props) => (
          <TextField
            size="small"
            label={label}
            value={part[name]}
            onChange={(event) => edit(part.key, { [name]: event.target.value })}
            slotProps={{ htmlInput: { 'aria-label': `${label}, part ${index + 1}` } }}
            {...props}
          />
        )
        return (
          <Box key={part.key} sx={{ py: 2, borderTop: `1px solid ${tokens.line}` }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1.2fr auto' }, gap: 1.5, alignItems: 'start' }}>
              {field('name', 'What is measured')}
              {field('unit', 'Unit')}
              <TextField select size="small" label="Result is" value={String(part.isText)} onChange={(event) => edit(part.key, { isText: event.target.value === 'true' })}>
                <MenuItem value="false">A number</MenuItem>
                <MenuItem value="true">In words</MenuItem>
              </TextField>
              <IconButton onClick={() => onChange(parts.filter((item) => item.key !== part.key))} disabled={parts.length === 1} aria-label={`Remove part ${index + 1}`}>
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Box>
            {part.isText ? (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5, mt: 1.5 }}>
                {field('normalText', 'Usual answer', { helperText: 'For example, Negative. Any other answer is marked as unusual.' })}
                {field('criticalText', 'Critical answers', { helperText: 'Separated by commas. A doctor is told at once.' })}
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gap: 1, mt: 1.5 }}>
                {GROUPS.map(([group, label]) => (
                  <Box key={group} sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ width: 130 }}>{label}</Typography>
                    {field(`${group}Low`, 'From', { type: 'number', sx: { width: 120 }, slotProps: { htmlInput: { step: 'any', 'aria-label': `${label} from, part ${index + 1}` } } })}
                    {field(`${group}High`, 'To', { type: 'number', sx: { width: 120 }, slotProps: { htmlInput: { step: 'any', 'aria-label': `${label} to, part ${index + 1}` } } })}
                    {group === 'women' && (
                      <Button size="small" color="inherit" onClick={() => edit(part.key, { womenLow: part.menLow, womenHigh: part.menHigh })} aria-label={`Same range for women, part ${index + 1}`}>
                        Same as men
                      </Button>
                    )}
                  </Box>
                ))}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
                  <Typography variant="body2" sx={{ width: 130, fontWeight: 600 }}>Critical</Typography>
                  {field('criticalLow', 'At or below', { type: 'number', sx: { width: 120 }, slotProps: { htmlInput: { step: 'any', 'aria-label': `Critical at or below, part ${index + 1}` } } })}
                  {field('criticalHigh', 'At or above', { type: 'number', sx: { width: 120 }, slotProps: { htmlInput: { step: 'any', 'aria-label': `Critical at or above, part ${index + 1}` } } })}
                  <Typography variant="body2" color="textSecondary">A doctor is told at once.</Typography>
                </Box>
              </Box>
            )}
          </Box>
        )
      })}
      <Button size="small" startIcon={<AddOutlined />} onClick={() => onChange([...parts, newPart()])}>
        Add another part
      </Button>
    </Box>
  )
}

export default TestPartsEditor
