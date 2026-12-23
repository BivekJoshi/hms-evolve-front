import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { PAY_LINE_KINDS } from '../../constants/hr.js'
import { newRequestKey } from '../../helper/billMath.js'

/** Allowances and deductions being typed. `withPercent` offers a percentage of the basic pay beside an amount. */
function PayLines({ lines, onChange, withPercent = false, disabled }) {
  const change = (key, name, value) => onChange(lines.map((line) => (line.key === key ? { ...line, [name]: value } : line)))
  const add = (kind) => onChange([...lines, { key: newRequestKey(), name: '', kind, amount: '', unit: 'MONEY' }])

  return (
    <Box>
      {lines.map((line) => (
        <Box key={line.key} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <TextField size="small" label="What for" value={line.name} onChange={(event) => change(line.key, 'name', event.target.value)} disabled={disabled} sx={{ flex: '2 1 150px' }} />
            <TextField size="small" label="How" select value={line.kind} onChange={(event) => change(line.key, 'kind', event.target.value)} disabled={disabled} sx={{ flex: '1 1 120px' }}>
              {Object.entries(PAY_LINE_KINDS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
            <TextField size="small" label={line.unit === 'PERCENT' ? 'Percent' : 'Amount'} type="number" value={line.amount} onChange={(event) => change(line.key, 'amount', event.target.value)} disabled={disabled} sx={{ flex: '1 1 90px' }} slotProps={{ htmlInput: { min: 0, step: 0.01, inputMode: 'decimal' } }} />
            {withPercent && (
              <TextField size="small" label="Of" select value={line.unit} onChange={(event) => change(line.key, 'unit', event.target.value)} disabled={disabled} sx={{ flex: '1 1 110px' }}>
                <MenuItem value="MONEY">Rupees</MenuItem>
                <MenuItem value="PERCENT">% of basic pay</MenuItem>
              </TextField>
            )}
          </Box>
          <IconButton aria-label={`Remove ${line.name || 'line'}`} onClick={() => onChange(lines.filter((other) => other.key !== line.key))} disabled={disabled}><DeleteOutlined /></IconButton>
        </Box>
      ))}
      <Button size="small" startIcon={<AddOutlined />} onClick={() => add('EARNING')} disabled={disabled}>Add an allowance</Button>
      <Button size="small" startIcon={<AddOutlined />} onClick={() => add('DEDUCTION')} disabled={disabled}>Add a deduction</Button>
    </Box>
  )
}

export default PayLines
