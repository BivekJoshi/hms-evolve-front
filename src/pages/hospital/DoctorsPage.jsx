import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { WEEKDAYS } from '../../constants/booking.js'
import { doctorPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDoctors } from '../../hooks/useDoctors.js'
import { formatMoney } from '../../utils/format.js'

/** "Sun, Mon, Wed", in week order. */
const workingDays = (hours) =>
  WEEKDAYS.filter((name, weekday) => hours.some((row) => row.weekday === weekday))
    .map((name) => name.slice(0, 3))
    .join(', ')

function DoctorsPage() {
  const { can } = useAuth()
  const query = useDoctors()

  const columns = [
    {
      label: 'Doctor',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
          <Typography variant="body2" color="text.secondary">{[row.specialty, row.qualification].filter(Boolean).join(' · ')}</Typography>
        </>
      ),
    },
    { label: 'Department', render: (row) => row.department?.name ?? '—' },
    { label: 'Days', render: (row) => workingDays(row.hours) || <Typography color="error">No hours set, so nobody can book</Typography> },
    { label: 'Per appointment', nowrap: true, render: (row) => `${row.slotMinutes} min` },
    { label: 'Fee before tax', nowrap: true, render: (row) => (row.consultationFee ? formatMoney(row.consultationFee) : 'Free') },
    ...(can('doctor:manage')
      ? [
          {
            label: 'Actions',
            align: 'right',
            render: (row) => (
              <Button size="small" variant="outlined" component={RouterLink} to={doctorPath(row.id)}>
                Edit
              </Button>
            ),
          },
        ]
      : []),
  ]

  return (
    <Box>
      <PageHeader title="Doctors" description="When each doctor sees patients. To add a doctor, add a staff account with the Doctor role." />
      <DataTable query={query} columns={columns} empty="No doctors yet." />
    </Box>
  )
}

export default DoctorsPage
