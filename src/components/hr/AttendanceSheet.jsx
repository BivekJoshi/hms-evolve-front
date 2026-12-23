import { Link as RouterLink, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DataTable from '../common/DataTable.jsx'
import PageHeader from '../common/PageHeader.jsx'
import PeriodPicker from '../report/PeriodPicker.jsx'
import { sayDays } from '../../constants/hr.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { staffMemberPath } from '../../constants/routes.js'
import { downloadCsv } from '../../helper/csv.js'
import { useAttendanceSheet } from '../../hooks/useHr.js'
import { formatPeriod, hospitalDay, monthOf } from '../../utils/hospitalTime.js'

const jobOf = (row) => row.jobTitle ?? ROLE_LABELS[row.role]

/** What a day says in the file: the hours worked, or why there are none. */
function sayMark(mark) {
  if (!mark) return ''
  if (mark.leave) return mark.leave
  if (mark.isMissed) return 'Did not come'
  const hours = mark.isHere ? 'Here now' : (mark.hours ?? 'No leaving time')
  return mark.isLate ? `${hours}, late` : hours
}

const count = (label, field, color) => ({
  label,
  align: 'right',
  render: (row) => <Typography component="span" sx={{ color: row[field] > 0 ? color : 'text.secondary', fontWeight: color && row[field] > 0 ? 600 : 400 }}>{row[field] || '—'}</Typography>,
})

const columns = [
  {
    label: 'Who',
    render: (row) => (
      <>
        <Link component={RouterLink} to={staffMemberPath(row.id)} underline="hover" color="inherit" sx={{ fontWeight: 600 }}>{row.name}</Link>
        <Typography variant="body2" color="textSecondary">{jobOf(row)}</Typography>
      </>
    ),
  },
  count('Planned', 'daysPlanned'),
  { label: 'Came', align: 'right', render: (row) => <strong>{row.daysWorked}</strong> },
  count('Late', 'daysLate', 'error.main'),
  count('Did not come', 'daysMissed', 'error.main'),
  count('On leave', 'daysOnLeave'),
  {
    label: 'Hours',
    align: 'right',
    render: (row) => (
      <>
        {row.hoursWorked}
        {row.daysNotClosed > 0 && <Typography variant="body2" color="error">{sayDays(row.daysNotClosed)} not counted: no leaving time</Typography>}
      </>
    ),
  },
]

/** Days and hours at work over a period, person by person; day by day in the file. */
function AttendanceSheet({ tabs }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const today = hospitalDay()
  const from = searchParams.get('from') ?? monthOf(today).from
  const to = searchParams.get('to') ?? today
  const query = useAttendanceSheet({ from, to })
  const sheet = query.data

  const download = () =>
    downloadCsv(`attendance-${sheet.from}-to-${sheet.to}.csv`, [
      ['Name', 'Job', ...sheet.days, 'Days planned', 'Came', 'Late', 'Did not come', 'On leave', 'Hours', 'Days without a leaving time'],
      ...sheet.people.map((row) => [row.name, jobOf(row), ...row.marks.map(sayMark), row.daysPlanned, row.daysWorked, row.daysLate, row.daysMissed, row.daysOnLeave, row.hoursWorked, row.daysNotClosed]),
    ])

  return (
    <Box>
      <PageHeader
        title="Attendance"
        description={`${formatPeriod(from, to)}. Days and hours are counted as on the payroll, without breaks. Late is more than 15 minutes after the planned time.`}
        action={<Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print</Button>}
      />
      {tabs}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', mb: 2.5, '@media print': { display: 'none' } }}>
        <PeriodPicker from={from} to={to} onChange={(period) => setSearchParams({ view: 'sheet', ...period }, { replace: true })} />
        <Button variant="outlined" startIcon={<DownloadOutlined />} onClick={download} disabled={!sheet || query.isPlaceholderData} sx={{ ml: { md: 'auto' } }}>
          Download for Excel
        </Button>
      </Box>
      <DataTable query={{ ...query, data: sheet?.people }} columns={columns} empty="Nobody works here yet." />
    </Box>
  )
}

export default AttendanceSheet
