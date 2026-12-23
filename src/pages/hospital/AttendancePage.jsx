import { useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import DayStepper from '../../components/common/DayStepper.jsx'
import Figures from '../../components/common/Figures.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import AttendanceSheet from '../../components/hr/AttendanceSheet.jsx'
import { ATTENDANCE_FIELDS, CANCEL_REASON_FIELDS } from '../../constants/hr.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddAttendance, useAttendance, useCorrectAttendance } from '../../hooks/useHr.js'
import { formatMinutes } from '../../utils/format.js'
import { tokens } from '../../theme/tokens.js'
import { formatLongDay, formatPaperWeekday, formatTime, hasPassed, hospitalDay, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const LATE_AFTER = 15 * 60 * 1000

/** Where someone stands on that day, as words and a colour. */
function standing({ entries, shifts: [shift], leave }) {
  const now = entries.find((entry) => entry.isOpen)
  if (now) return now.breakSince ? [`On a break since ${formatTime(now.breakSince)}`, tokens.amberInk] : ['Here now', 'primary.main']
  if (entries.length) return entries.some((entry) => !entry.leftAt) ? ['Did not press when leaving', 'error.main'] : ['Was here', 'text.primary']
  if (leave) return [leave.isHalfDay ? `${leave.type}, half a day` : leave.type, 'text.primary']
  if (shift) return hasPassed(shift.startsAt) ? ['Did not come', 'error.main'] : ['Expected', 'text.secondary']
  return ['—', 'text.secondary']
}

/** One day: who should be here, who is, and putting an entry right. */
function OneDay({ tabs }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const day = searchParams.get('day') ?? today
  const query = useAttendance(day)
  const dialogs = useFormDialog({ add: useAddAttendance(), correct: useCorrectAttendance() })
  const people = query.data?.people ?? []
  const toTimes = ({ cameAt, leftAt, breakMinutes }) => ({ cameAt: cameAt && toMoment(cameAt), leftAt: leftAt ? toMoment(leftAt) : null, breakMinutes: Number(breakMinutes) })

  const add = (person) =>
    dialogs.open('add', {
      title: `${person.name} was here`,
      fields: ATTENDANCE_FIELDS,
      initialValues: person.shifts[0] ? { cameAt: toLocalInput(person.shifts[0].startsAt) } : { cameAt: `${day}T09:00` },
      toPayload: ({ note, ...values }) => ({ staffId: person.id, note, ...toTimes(values) }),
      submitLabel: 'Add entry',
    })

  const correct = (person, entry) =>
    dialogs.open('correct', {
      title: `Correct the entry of ${person.name}`,
      text: `The old entry is kept, but no longer counts.${entry.breakSince ? ` The break that began at ${formatTime(entry.breakSince)} has not ended. If they have left, add its minutes to the break.` : ''}`,
      fields: [...ATTENDANCE_FIELDS.filter((field) => field.name !== 'note'), ...CANCEL_REASON_FIELDS],
      initialValues: { cameAt: toLocalInput(entry.cameAt), leftAt: entry.leftAt ? toLocalInput(entry.leftAt) : '', breakMinutes: entry.breakMinutes },
      toPayload: ({ reason, ...values }) => ({ id: entry.id, reason, ...toTimes(values) }),
      submitLabel: 'Save entry',
    })

  const columns = [
    {
      label: 'Who',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
          <Typography variant="body2" color="textSecondary">{row.jobTitle ?? ROLE_LABELS[row.role]}</Typography>
        </>
      ),
    },
    { label: 'Planned', nowrap: true, render: (row) => row.shifts.map((shift) => <div key={shift.id}>{formatTime(shift.startsAt)} – {formatTime(shift.endsAt)}</div>) },
    {
      label: 'Came and left',
      nowrap: true,
      render: (row) =>
        row.entries.map((entry) => {
          const shift = row.shifts[0]
          const isLate = shift && entry === row.entries[0] && new Date(entry.cameAt) - new Date(shift.startsAt) > LATE_AFTER
          return (
            <Box key={entry.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <span>{formatTime(entry.cameAt)} – {entry.leftAt ? formatTime(entry.leftAt) : '…'}</span>
              {isLate && <Typography component="span" variant="body2" color="error">Late</Typography>}
              {entry.isCorrected && <Typography component="span" variant="body2" color="textSecondary">By hand</Typography>}
              <Button size="small" onClick={() => correct(row, entry)} sx={{ '@media print': { display: 'none' } }}>Correct</Button>
            </Box>
          )
        }),
    },
    {
      label: 'Worked',
      nowrap: true,
      render: (row) => (
        <>
          {row.workedMinutes > 0 ? formatMinutes(row.workedMinutes) : '—'}
          {row.breakMinutes > 0 && <Typography variant="body2" color="textSecondary">Break {formatMinutes(row.breakMinutes)}</Typography>}
        </>
      ),
    },
    {
      label: 'Day',
      render: (row) => {
        const [text, color] = standing(row)
        return <Typography sx={{ color, fontWeight: 600 }}>{text}</Typography>
      },
    },
    { label: '', align: 'right', nowrap: true, render: (row) => day <= today && row.entries.length === 0 && <Button size="small" onClick={() => add(row)} sx={{ '@media print': { display: 'none' } }}>Was here</Button> },
  ]

  const count = (test) => query.data && people.filter(test).length
  return (
    <Box>
      <PageHeader
        title="Attendance"
        description={<><OnPaper paper={formatPaperWeekday(day)}>{formatLongDay(day)}</OnPaper>. People press “I’m here” under their own name, or on My work.</>}
        action={<Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print</Button>}
      />
      {tabs}
      <DayStepper day={day} onChange={(next) => setSearchParams(next === today ? {} : { day: next }, { replace: true })} />
      <Box sx={{ mb: 2.5 }}>
        <Figures
          items={[
            { label: 'Came', value: count((person) => person.entries.length > 0) },
            { label: 'Planned', value: count((person) => person.shifts.length > 0) },
            { label: 'Did not come', value: count((person) => standing(person)[0] === 'Did not come') },
            { label: 'On leave', value: count((person) => person.leave) },
          ]}
        />
      </Box>
      <DataTable query={{ ...query, data: query.data && people }} columns={columns} empty="Nobody works here yet." />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

function AttendancePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const View = searchParams.get('view') === 'sheet' ? AttendanceSheet : OneDay
  const tabs = (
    <Tabs value={View === OneDay ? 'day' : 'sheet'} onChange={(event, view) => setSearchParams(view === 'sheet' ? { view } : {}, { replace: true })} sx={{ mb: 2.5, '@media print': { display: 'none' } }}>
      <Tab value="day" label="One day" />
      <Tab value="sheet" label="A month" />
    </Tabs>
  )
  return <View tabs={tabs} />
}

export default AttendancePage
