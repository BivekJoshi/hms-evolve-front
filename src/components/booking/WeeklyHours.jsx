import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import { WEEKDAYS } from '../../constants/booking.js'
import { tokens } from '../../theme/tokens.js'

/** A doctor's week. `hours` is `[{ weekday, start: "09:00", end: "13:00" }]`; a day may have several. */
function WeeklyHours({ hours, onChange, disabled }) {
  const edit = (index, change) => onChange(hours.map((row, i) => (i === index ? { ...row, ...change } : row)))
  const add = (weekday) => onChange([...hours, { weekday, start: '09:00', end: '13:00' }])
  const remove = (index) => onChange(hours.filter((row, i) => i !== index))
  const copyToWeek = (weekday) => {
    const day = hours.filter((row) => row.weekday === weekday)
    onChange(WEEKDAYS.flatMap((name, target) => day.map((row) => ({ ...row, weekday: target }))))
  }

  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {WEEKDAYS.map((name, weekday) => {
        const rows = hours.map((row, index) => ({ ...row, index })).filter((row) => row.weekday === weekday)
        return (
          <Box
            component="li"
            key={name}
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '110px 1fr auto' }, gap: 1.5, py: 1.5, borderTop: `1px solid ${tokens.line}`, alignItems: 'start' }}
          >
            <Typography sx={{ fontWeight: 600, pt: { sm: 1 } }}>{name}</Typography>
            <Box sx={{ display: 'grid', gap: 1 }}>
              {rows.length === 0 && (
                <Typography color="text.secondary" sx={{ pt: { sm: 1 } }}>
                  Not working
                </Typography>
              )}
              {rows.map((row) => (
                <Box key={row.index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {['start', 'end'].map((edge) => (
                    <TextField
                      key={edge}
                      type="time"
                      size="small"
                      value={row[edge]}
                      onChange={(event) => edit(row.index, { [edge]: event.target.value })}
                      disabled={disabled}
                      slotProps={{ htmlInput: { 'aria-label': `${name} ${edge === 'start' ? 'from' : 'until'}` } }}
                    />
                  ))}
                  <IconButton size="small" onClick={() => remove(row.index)} disabled={disabled} aria-label={`Remove ${name} ${row.start} to ${row.end}`}>
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Button size="small" startIcon={<AddOutlined />} onClick={() => add(weekday)} disabled={disabled} aria-label={`Add hours on ${name}`}>
                Add
              </Button>
              {rows.length > 0 && (
                <Button size="small" color="inherit" onClick={() => copyToWeek(weekday)} disabled={disabled} aria-label={`Copy ${name} to every day`}>
                  Copy to all
                </Button>
              )}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default WeeklyHours
