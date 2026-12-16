import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { sayEntry, sayKinds, TIMELINE_GROUPS, TIMELINE_KINDS } from '../../constants/timeline.js'
import { describeVitals } from '../../constants/visit.js'
import { targetAddress } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useSection } from '../../hooks/useRecords.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatLongDay, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

const SHOWN = 100 // entries at first, and how many more each time

/** Entries under the day they happened on, both latest first. */
function byDay(entries) {
  const days = new Map()
  for (const entry of entries) {
    const day = hospitalDay(entry.at)
    if (!days.has(day)) days.set(day, [])
    days.get(day).push(entry)
  }
  return [...days]
}

/** One thing that happened: the time on the left, what and who beside it. */
function Entry({ entry, to }) {
  const { kind, code, at, hasNoTime, title, detail, by, readings, amount } = entry
  const { status } = TIMELINE_KINDS[kind]
  const headline = sayEntry(entry)
  const text = readings ? describeVitals(readings).map(([, value]) => value).join(', ') : detail
  return (
    <Box component="li" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '84px minmax(0, 1fr)' }, columnGap: 2, py: 1.25, borderTop: `1px solid ${tokens.lineSoft}` }}>
      <Typography variant="body2" color="textSecondary" sx={{ lineHeight: '1.5rem' }}>{hasNoTime ? '' : formatTime(at)}</Typography>
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.5 }}>
          <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
            {to ? <Link component={RouterLink} to={to}>{headline}</Link> : headline}
            {title && <Box component="span" sx={{ fontWeight: 400 }}>: {title}</Box>}
            {Number.isFinite(amount) && <Box component="span" sx={{ fontWeight: 400 }}>, {formatMoney(amount)}</Box>}
          </Typography>
          {status && <StatusChip status={code} meta={status} />}
        </Box>
        {text && <Typography variant="body2" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{text}</Typography>}
        {by && <Typography variant="body2" color="textSecondary">{by}</Typography>}
      </Box>
    </Box>
  )
}

/** All that happened to the patient, the latest first, as far as this person may see it. */
function TimelineSection({ record }) {
  const { can } = useAuth()
  const [days, setDays] = useState({ from: '', to: '' })
  const [group, setGroup] = useState(null)
  const [count, setCount] = useState(SHOWN)
  const params = { ...(days.from && { from: days.from }), ...(days.to && { to: days.to }) }
  const query = useSection(record.patient.id, 'timeline', params)

  const dayField = (name, label) => (
    <TextField
      type="date"
      size="small"
      label={label}
      value={days[name]}
      onChange={(event) => setDays((current) => ({ ...current, [name]: event.target.value }))}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: hospitalDay() } }}
    />
  )

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
        {dayField('from', 'From')}
        {dayField('to', 'To')}
        {(days.from || days.to) && <Button color="inherit" onClick={() => setDays({ from: '', to: '' })}>All days</Button>}
      </Box>
      <Section query={query}>
        {({ entries, cut, hidden, perKind }) => {
          const groups = Object.entries(TIMELINE_GROUPS).filter(([, { kinds }]) => kinds.some((kind) => entries.some((entry) => entry.kind === kind)))
          const chosen = groups.find(([key]) => key === group)
          const wanted = chosen ? entries.filter((entry) => chosen[1].kinds.includes(entry.kind)) : entries
          const left = wanted.length - count
          return (
            <>
              {groups.length > 1 && (
                <Box role="group" aria-label="What to show" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {[[null, { label: 'Everything' }], ...groups].map(([key, { label }]) => {
                    const isChosen = key === (chosen?.[0] ?? null)
                    return <Chip key={label} label={label} onClick={() => setGroup(key)} aria-pressed={isChosen} color={isChosen ? 'primary' : 'default'} variant={isChosen ? 'filled' : 'outlined'} />
                  })}
                </Box>
              )}
              {cut.length > 0 && <Alert severity="info">Only the latest {perKind} are shown of: {sayKinds(cut)}. Choose days to see earlier ones.</Alert>}
              {wanted.length === 0 && <Typography color="textSecondary">{days.from || days.to ? 'Nothing happened on these days.' : 'Nothing has happened yet.'}</Typography>}
              {byDay(wanted.slice(0, count)).map(([day, rows]) => (
                <Paper key={day} variant="outlined" component="section" sx={{ borderColor: tokens.line, px: { xs: 2, md: 2.5 }, pt: 1.5, pb: 0.5 }}>
                  <Typography variant="h3" component="h2" sx={{ mb: 1 }}>{formatLongDay(day)}</Typography>
                  <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                    {rows.map((entry) => <Entry key={entry.id} entry={entry} to={targetAddress(can, entry)} />)}
                  </Box>
                </Paper>
              ))}
              {left > 0 && <Button variant="outlined" color="inherit" onClick={() => setCount(count + SHOWN)} sx={{ justifySelf: 'start' }}>Show {Math.min(left, SHOWN)} more</Button>}
              {hidden.length > 0 && <Typography variant="body2" color="textSecondary">Your role doesn’t see: {sayKinds(hidden)}.</Typography>}
            </>
          )
        }}
      </Section>
    </Box>
  )
}

export default TimelineSection
