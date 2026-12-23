import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import EmergencyMarks from './EmergencyMarks.jsx'
import PriorityMark from './PriorityMark.jsx'
import { emergencyPath } from '../../constants/routes.js'
import { describePerson, minutesSince, sayOverdue, triageLabel } from '../../helper/emergency.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatMinutes } from '../../utils/format.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** Everyone who is here now, who can't wait first. The front desk sees them as they came. */
function BoardTable({ query, now, take, onTriage }) {
  const { can } = useAuth()
  const isMedical = can('vitals:record')
  const isDoctor = can('consultation:write')

  const actions = (visit) => (
    <>
      <Button size="small" sx={{ whiteSpace: 'nowrap' }} variant={visit.priority ? 'text' : 'contained'} color={visit.priority ? 'inherit' : 'primary'} onClick={() => onTriage(visit)}>{triageLabel(visit)}</Button>
      {isDoctor && !visit.doctor && !visit.patient.diedAt && <Button size="small" variant="outlined" loading={take.isPending && take.variables?.id === visit.id} onClick={() => take.mutate({ id: visit.id, fromDoctorId: null })}>Take</Button>}
    </>
  )

  const columns = [
    {
      label: 'Patient',
      render: (visit) => (
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          {isMedical && <PriorityMark priority={visit.priority} />}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5 }}>
              <Link component={RouterLink} to={emergencyPath(visit.id)} sx={{ fontWeight: 600 }}>{visit.patient.name}</Link>
              <EmergencyMarks visit={visit} />
            </Box>
            <Typography variant="body2">{visit.complaint}</Typography>
            <Typography variant="body2" color="textSecondary">{describePerson(visit)}</Typography>
            {/* On a phone these have no column of their own. */}
            <Typography variant="body2" color="textSecondary" sx={{ display: { sm: 'none' } }}>{[visit.place, visit.doctor?.name].filter(Boolean).join(', ')}</Typography>
            {isMedical && <Box sx={{ display: { xs: 'flex', sm: 'none' }, flexWrap: 'wrap', gap: 1, mt: 0.5 }}>{actions(visit)}</Box>}
          </Box>
        </Box>
      ),
    },
    {
      label: 'Here for',
      nowrap: true,
      render: (visit) => {
        const overdue = sayOverdue(visit, now)
        return (
          <>
            <Typography sx={{ fontWeight: 600 }}>{formatMinutes(minutesSince(visit.arrivedAt, now))}</Typography>
            {overdue ? <Typography variant="body2" color="error" sx={{ fontWeight: 700, whiteSpace: { xs: 'normal', sm: 'nowrap' } }}>{overdue}</Typography> : <Typography variant="body2" color="textSecondary">since {formatMoment(visit.arrivedAt)}</Typography>}
          </>
        )
      },
    },
    { label: 'Where', wide: true, render: (visit) => visit.place ?? '—' },
    {
      label: 'Doctor',
      wide: true,
      render: (visit) =>
        visit.doctor ? (
          <>
            <Typography>{visit.doctor.name}</Typography>
            {isMedical && visit.notesFinished && <Typography variant="body2" color="textSecondary">Notes finished</Typography>}
          </>
        ) : (
          <Typography color="textSecondary">Nobody yet</Typography>
        ),
    },
    ...(isMedical
      ? [
          {
            label: 'Actions',
            align: 'right',
            wide: true,
            render: (visit) => <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 1 }}>{actions(visit)}</Box>,
          },
        ]
      : []),
  ]

  return <DataTable query={query} columns={columns} empty="Nobody is in the emergency department." />
}

export default BoardTable
