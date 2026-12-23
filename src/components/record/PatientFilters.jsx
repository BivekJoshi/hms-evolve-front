import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import TuneOutlined from '@mui/icons-material/TuneOutlined'
import { GENDER_LABELS } from '../../constants/booking.js'
import { INSURED, SEEN_PERIODS, STANDINGS } from '../../constants/patientFilters.js'
import DateField from '../../form/DateField.jsx'
import { describeFilters } from '../../helper/patientFilters.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCalendar } from '../../hooks/useCalendar.js'
import { useRecordFilters } from '../../hooks/useRecords.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

const entriesOf = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const SEEN_OPTIONS = Object.entries(SEEN_PERIODS).map(([value, { label }]) => ({ value, label }))

/** The ones no longer in use stay on the list, as their patients still have to be found. */
const toOptions = (rows = [], gone) => rows.map(({ id, name, isActive = true }) => ({ value: String(id), label: isActive ? name : `${name} (${gone})` }))

function Choice({ label, any, value, options, onChange, error }) {
  const isKnown = options.some((option) => option.value === value)
  return (
    <TextField
      select
      fullWidth
      label={label}
      value={isKnown ? value : ''}
      onChange={(event) => onChange(event.target.value)}
      error={Boolean(error)}
      helperText={error?.message}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
    >
      <MenuItem value="">{any}</MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
      ))}
    </TextField>
  )
}

/** Two small fields side by side, or below each other where each would be narrower than `least`. */
const Pair = ({ least = 80, children }) => <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${least}px, 1fr))`, columnGap: 1, rowGap: 1.5 }}>{children}</Box>

const DAY_WIDTH = { AD: 128, BS: 196 }
// The browser's own field is just too wide for two of them side by side.
const smallDay = { '& input': { px: 1.25, fontSize: '0.8125rem', height: '1.3475rem' }, '& input::-webkit-calendar-picker-indicator': { ml: 0 } }

function Day({ label, value, onChange }) {
  const calendar = useCalendar()
  return (
    <DateField
      fullWidth
      label={label}
      value={value}
      onChange={onChange}
      max={hospitalDay()}
      sx={calendar === 'AD' ? smallDay : undefined}
    />
  )
}

function Age({ label, value, onChange, ...props }) {
  return (
    <TextField
      fullWidth
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 3))}
      slotProps={{ htmlInput: { inputMode: 'numeric' } }}
      {...props}
    />
  )
}

/**
 * Above the patient list: whom to show. On a phone only the search shows until the
 * rest is opened; on a wider screen only the rarer filters wait behind the button.
 * `total` is how many patients fit.
 */
function PatientFilters({ filters, change, clear, total }) {
  const { can } = useAuth()
  const dayWidth = DAY_WIDTH[useCalendar()]
  const { data: choices, error } = useRecordFilters()
  const [isOpen, setIsOpen] = useState(false)
  // Illnesses are for doctors. Everyone else finds what was written when booking.
  const problemLabel = can('consultation:write') ? 'Problem' : 'Reason for visit'
  const inUse = describeFilters(filters, choices, problemLabel)
  const set = (name) => (value) => change({ [name]: value })
  const isAgeBackwards = filters.ageFrom !== '' && filters.ageTo !== '' && Number(filters.ageFrom) > Number(filters.ageTo)

  return (
    <Box sx={{ p: 2 }}>
      <Box
        id="patient-filters"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
          gap: 1.5,
          alignItems: 'start',
          '& > .usual': { display: { xs: isOpen ? 'block' : 'none', sm: 'block' } },
          '& > .rare': { display: isOpen ? 'block' : 'none' },
        }}
      >
        <TextField
          label="Name, phone or patient number"
          value={filters.search}
          onChange={(event) => change({ search: event.target.value })}
          sx={{ gridColumn: { sm: 'span 2' } }}
        />
        <Box className="usual">
          <TextField
            fullWidth
            label={problemLabel}
            placeholder={can('consultation:write') ? 'Such as diabetes, or I10' : 'Such as fever'}
            value={filters.problem}
            onChange={(event) => change({ problem: event.target.value })}
          />
        </Box>
        <Box className="usual">
          <Choice label="Last seen" any="Any time" value={filters.seen} options={SEEN_OPTIONS} onChange={(seen) => change({ seen, seenFrom: '', seenTo: '' })} />
          {filters.seen === 'DATES' && (
            <Box sx={{ mt: 1.5 }}>
              <Pair least={dayWidth}>
                <Day label="From" value={filters.seenFrom} onChange={set('seenFrom')} />
                <Day label="To" value={filters.seenTo} onChange={set('seenTo')} />
              </Pair>
            </Box>
          )}
        </Box>
        <Box className="usual">
          <Choice label="Last seen in" any="Any department" value={filters.department} options={toOptions(choices?.departments, 'closed')} onChange={set('department')} error={error} />
        </Box>
        <Box className="usual">
          <Choice label="Last seen by" any="Any doctor" value={filters.doctor} options={toOptions(choices?.doctors, 'switched off')} onChange={set('doctor')} />
        </Box>
        <Box className="usual">
          <Choice label="Gender" any="Any gender" value={filters.gender} options={entriesOf(GENDER_LABELS)} onChange={set('gender')} />
        </Box>
        <Box className="usual">
          <Pair>
            <Age label="Age from" value={filters.ageFrom} onChange={set('ageFrom')} />
            <Age label="Age to" value={filters.ageTo} onChange={set('ageTo')} error={isAgeBackwards} helperText={isAgeBackwards ? `Less than ${filters.ageFrom}` : undefined} />
          </Pair>
        </Box>

        <Box className="rare">
          <TextField fullWidth label="Address" placeholder="Such as Butwal" value={filters.address} onChange={(event) => change({ address: event.target.value })} />
        </Box>
        <Box className="rare">
          <Choice label="Now" any="Anything" value={filters.standing} options={entriesOf(STANDINGS)} onChange={set('standing')} />
        </Box>
        <Box className="rare">
          <Pair least={dayWidth}>
            <Day label="Registered from" value={filters.registeredFrom} onChange={set('registeredFrom')} />
            <Day label="Registered to" value={filters.registeredTo} onChange={set('registeredTo')} />
          </Pair>
        </Box>
        {can('patient:manage') && (
          <Box className="rare">
            <Choice label="Insurance" any="Any or none" value={filters.insurance} options={[...entriesOf(INSURED), ...toOptions(choices?.insurers)]} onChange={set('insurance')} />
          </Box>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 1.5 }}>
        <Button size="small" variant="outlined" color="inherit" startIcon={<TuneOutlined />} onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-controls="patient-filters">
          {isOpen ? 'Fewer filters' : 'More filters'}
        </Button>
        {inUse.map(({ label, names }) => (
          <Chip key={names[0]} label={label} onDelete={() => change(Object.fromEntries(names.map((name) => [name, ''])))} sx={{ maxWidth: '100%' }} />
        ))}
        {(inUse.length > 0 || filters.search !== '') && <Button size="small" onClick={clear}>Clear all</Button>}
        {total !== undefined && (
          <Typography role="status" variant="body2" color="textSecondary" sx={{ ml: 'auto' }}>
            {total === 1 ? '1 patient' : `${total.toLocaleString('en-IN')} patients`}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default PatientFilters
