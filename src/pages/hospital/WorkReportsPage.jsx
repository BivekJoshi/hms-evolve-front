import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DayStepper from '../../components/common/DayStepper.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import ReportText from '../../components/hr/ReportText.jsx'
import { sayTimes } from '../../constants/hr.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { staffMemberPath } from '../../constants/routes.js'
import { useWorkReports } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatLongDay, formatMoment, formatPaperWeekday, hospitalDay, moveDay } from '../../utils/hospitalTime.js'

const SHOW = {
  ALL: { label: 'All', test: () => true },
  HELD_UP: { label: 'Held up', test: ({ report }) => Boolean(report?.blocker) },
  DIFFICULT: { label: 'Difficult days', test: ({ report }) => report?.rating === 'DIFFICULT' },
  MISSING: { label: 'Nothing written', test: ({ report }) => !report },
}

const cards = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 2, alignItems: 'start' }

/** "12 of 15 wrote. 3 held up. 2 difficult days." */
function sayCount(people) {
  const count = (show) => people.filter(SHOW[show].test).length
  const heldUp = count('HELD_UP')
  const difficult = count('DIFFICULT')
  return [`${people.length - count('MISSING')} of ${people.length} wrote.`, heldUp > 0 && `${heldUp} held up.`, difficult > 0 && `${difficult} difficult ${difficult === 1 ? 'day' : 'days'}.`].filter(Boolean).join(' ')
}

const PersonLink = ({ person }) => (
  <Link component={RouterLink} to={staffMemberPath(person.id)} underline="hover" color="inherit" sx={{ fontWeight: 600 }}>{person.name}</Link>
)

/** What one person wrote about their day. */
function ReportCard({ person }) {
  const { report } = person
  return (
    <Paper variant="outlined" component="article" sx={{ p: 2, borderColor: tokens.line, breakInside: 'avoid' }}>
      <Box sx={{ mb: 1.25 }}>
        <PersonLink person={person} />
        <Typography variant="body2" color="textSecondary">{person.jobTitle ?? ROLE_LABELS[person.role]}</Typography>
      </Box>
      <ReportText report={report} />
      <Typography variant="body2" color="textSecondary" sx={{ mt: 1.25 }}>
        {person.workedMinutes > 0 ? `Worked ${sayTimes(person)}. ` : ''}
        {report.editedAt ? `Changed ${formatMoment(report.editedAt)}` : `Written ${formatMoment(report.createdAt)}`}
      </Typography>
    </Paper>
  )
}

/** Those who were here and wrote nothing. Folded away, unless they are what is being looked for. */
function Missing({ people, startsOpen }) {
  const [isOpen, setIsOpen] = useState(startsOpen)
  return (
    <Box sx={{ mt: 2 }}>
      <Button size="small" color="inherit" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} endIcon={<ExpandMoreOutlined sx={{ transform: isOpen ? 'rotate(180deg)' : 'none' }} />} sx={{ ml: -1 }}>
        Nothing written ({people.length})
      </Button>
      {isOpen && (
        <Box component="ul" sx={{ ...cards, gap: 1, m: 0, mt: 0.5, p: 0, listStyle: 'none' }}>
          {people.map((person) => (
            <li key={person.id}>
              <PersonLink person={person} />
              <Typography variant="body2" color="textSecondary">{[person.isHere && 'Still at work.', person.workedMinutes > 0 && `Worked ${sayTimes(person)}.`].filter(Boolean).join(' ')}</Typography>
            </li>
          ))}
        </Box>
      )}
    </Box>
  )
}

/** "Today, Wednesday 16 December 2026" */
function sayDay(day) {
  const today = hospitalDay()
  if (day === today) return `Today, ${formatLongDay(day)}`
  return day === moveDay(today, -1) ? `Yesterday, ${formatLongDay(day)}` : formatLongDay(day)
}

/** One day: who wrote, the ones to read first at the top. `show` and `name` narrow it down. */
function Day({ day, show, name }) {
  const { data, isPending, error } = useWorkReports(day)
  const people = data?.people ?? []
  const shown = people.filter((person) => SHOW[show].test(person) && person.name.toLowerCase().includes(name))
  const wrote = shown.filter((person) => person.report)
  const missing = shown.filter((person) => !person.report)

  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h2"><OnPaper paper={formatPaperWeekday(day)}>{sayDay(day)}</OnPaper></Typography>
      {data && <Typography color="textSecondary" sx={{ mb: 1.5 }}>{people.length ? sayCount(people) : 'Nobody has been at work.'}</Typography>}
      {isPending && <Skeleton variant="rounded" height={140} sx={{ mt: 1.5 }} />}
      {error && <Alert severity="error" sx={{ mt: 1.5 }}>{error.message}</Alert>}
      {people.length > 0 && shown.length === 0 && <Typography>Nobody matches.</Typography>}
      <Box sx={cards}>
        {wrote.map((person) => <ReportCard key={person.id} person={person} />)}
      </Box>
      {missing.length > 0 && <Missing key={show} people={missing} startsOpen={show === 'MISSING'} />}
    </Box>
  )
}

/** What people wrote about their work, for the admin: today and yesterday, or one day. */
function WorkReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [show, setShow] = useState('ALL')
  const [name, setName] = useState('')
  const today = hospitalDay()
  const chosen = searchParams.get('day')
  const days = chosen ? [chosen] : [today, moveDay(today, -1)]

  return (
    <Box>
      <PageHeader
        title="Work day reports"
        description="What people write about their day when they leave. Who is held up comes first, then who had a difficult day."
        action={<Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print</Button>}
      />
      <DayStepper day={chosen ?? today} onChange={(next) => setSearchParams(next === today ? {} : { day: next }, { replace: true })}>
        <ToggleButtonGroup exclusive size="small" value={show} onChange={(event, next) => next && setShow(next)} aria-label="Which reports" sx={{ flexWrap: 'wrap', ml: { md: 'auto' } }}>
          {Object.entries(SHOW).map(([key, { label }]) => <ToggleButton key={key} value={key}>{label}</ToggleButton>)}
        </ToggleButtonGroup>
        <TextField label="Name" size="small" value={name} onChange={(event) => setName(event.target.value)} sx={{ width: 200 }} />
      </DayStepper>
      {days.map((day) => <Day key={day} day={day} show={show} name={name.trim().toLowerCase()} />)}
    </Box>
  )
}

export default WorkReportsPage
