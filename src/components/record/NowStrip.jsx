import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import StatusChip from '../common/StatusChip.jsx'
import { describeBed } from '../../constants/admission.js'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { admissionPath, emergencyPath, patientPath, surgeryPath } from '../../constants/routes.js'
import { SURGERY_STATUS } from '../../constants/theatre.js'
import { appointmentAddress } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment, formatTime, hasPassed } from '../../utils/hospitalTime.js'

/** One thing that is going on, with the way to it on the right. */
function Item({ label, value, note, chip, isLate = false, to, open }) {
  return (
    <Box sx={{ flex: '1 1 280px', minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, px: { xs: 2, md: 2.5 }, py: 1.5, bgcolor: tokens.surface }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 500 }}>{label}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.25 }}>
          <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere', color: isLate ? 'error.main' : 'text.primary' }}>{value}</Typography>
          {chip}
        </Box>
        {note && <Typography variant="body2" color="textSecondary">{note}</Typography>}
      </Box>
      <Button component={RouterLink} to={to} size="small" variant="outlined" sx={{ flexShrink: 0 }}>{open}</Button>
    </Box>
  )
}

/** Where the patient is right now: the emergency department, today's visit, the bed, when readings are due, the operation ahead. Nothing in between. */
function NowStrip({ patient, now: { emergency, visit, stay, operation } }) {
  const { can } = useAuth()
  if (!emergency && !visit && !stay) return null
  const isLate = Boolean(stay?.nextReadingAt) && hasPassed(stay.nextReadingAt)

  return (
    <Paper variant="outlined" component="section" aria-label="Right now" sx={{ display: 'flex', flexWrap: 'wrap', gap: '1px', overflow: 'hidden', mb: 2.5, borderColor: tokens.line, bgcolor: tokens.line }}>
      {emergency && (
        <Item
          label="In the emergency department"
          value={emergency.place ?? 'Here now'}
          note={[emergency.doctor ?? 'No doctor yet', `since ${formatMoment(emergency.arrivedAt)}`].join(', ')}
          to={emergencyPath(emergency.id)}
          open="Open"
        />
      )}
      {visit && (
        <Item
          label={visit.isEmergency ? 'Emergency visit' : 'Visit today'}
          value={visit.doctor.name}
          chip={!visit.isEmergency && <StatusChip status={visit.status} meta={APPOINTMENT_STATUS} />} // nobody waits at a door there
          note={[visit.isEmergency ? 'Notes not finished yet' : visit.isWalkIn ? 'Walk-in' : formatTime(visit.startsAt), visit.tokenNo && `token ${visit.tokenNo}`].filter(Boolean).join(', ')}
          to={appointmentAddress(can, visit)}
          open={can('vitals:record') ? 'Open visit' : 'Open'}
        />
      )}
      {stay && (
        <Item
          label={stay.status === 'ADMITTED' ? 'In a bed' : 'Waiting for a bed'}
          value={stay.wardName ? describeBed(stay) : 'No bed yet'}
          note={[stay.doctor, stay.admittedAt && `since ${formatMoment(stay.admittedAt)}`, stay.readyAt && 'ready to go home'].filter(Boolean).join(', ')}
          to={admissionPath(stay.id)}
          open="Open stay"
        />
      )}
      {stay?.nextReadingAt && <Item label="Readings" value={`${isLate ? 'Due since' : 'Due'} ${formatMoment(stay.nextReadingAt)}`} isLate={isLate} to={patientPath(patient.id, 'readings')} open="Take them" />}
      {operation && (
        <Item
          label={operation.isEmergency ? 'Emergency operation' : 'Operation'}
          value={operation.operation}
          chip={operation.status !== 'PLANNED' && <StatusChip status={operation.status} meta={SURGERY_STATUS} />}
          note={[formatMoment(operation.startsAt), operation.room].join(', ')}
          to={surgeryPath(operation.id)}
          open="Open"
        />
      )}
    </Paper>
  )
}

export default NowStrip
