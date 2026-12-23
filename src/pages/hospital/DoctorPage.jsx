import { Link as RouterLink, useNavigate, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import HoursPanel from '../../components/doctor/HoursPanel.jsx'
import TimeOffPanel from '../../components/doctor/TimeOffPanel.jsx'
import TodayPanel from '../../components/doctor/TodayPanel.jsx'
import { DOCTOR_TODAY, doctorFields } from '../../constants/booking.js'
import { ROUTES, staffMemberPath } from '../../constants/routes.js'
import { currentTimeOff, describeTimeOff, doctorToday } from '../../helper/doctor.js'
import { describeFollowUps } from '../../helper/followUp.js'
import { initialsOf } from '../../helper/navigation.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAddTimeOff, useDoctor, useRemoveTimeOff, useUpdateDoctor } from '../../hooks/useDoctors.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useDepartments } from '../../hooks/useStaff.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const NOT_SET = 'Not set'

/** One doctor: who they are, when they see patients, and who comes today. The desk reads it; an admin changes one part at a time. */
function DoctorPage() {
  const { doctorId } = useParams()
  const { can } = useAuth()
  const navigate = useNavigate()
  const canEdit = can('doctor:manage')
  const { data: doctor, isPending, error } = useDoctor(doctorId)
  const { data: departments, error: departmentsError } = useDepartments({ enabled: canEdit })
  const dialogs = useFormDialog({ edit: useUpdateDoctor(), addTimeOff: useAddTimeOff(), removeTimeOff: useRemoveTimeOff() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, name, department, specialty, qualification, registrationNo, room, phone, slotMinutes, consultationFee, followUpDays, followUpFee } = doctor
  const away = currentTimeOff(doctor)

  const edit = () => {
    const before = { name, phone, departmentId: department?.id, specialty, qualification, registrationNo, room, slotMinutes, consultationFee, followUpDays, followUpFee }
    dialogs.open('edit', {
      title: `Edit ${name}`,
      // A department that was turned off stays choosable for a doctor already in it.
      fields: doctorFields(departments.filter((item) => item.isActive || item.id === department?.id)),
      initialValues: before,
      // Only what was changed, so that a colleague's change made meanwhile stays.
      toPayload: (values) => ({ id, ...Object.fromEntries(Object.entries(values).filter(([field, value]) => value !== String(before[field] ?? ''))) }),
      submitLabel: 'Save changes',
    })
  }

  return (
    <>
      <RecordHeader
        photo={<Avatar aria-hidden variant="rounded" sx={{ width: 72, height: 72, borderRadius: '8px', bgcolor: tokens.wardTint, color: 'primary.main', fontSize: '1.5rem', fontWeight: 600, display: { xs: 'none', sm: 'flex' } }}>{initialsOf(name.replace(/^dr\.?\s+/i, ''))}</Avatar>}
        name={name}
        status={<StatusChip status={doctorToday(doctor)} meta={DOCTOR_TODAY} />}
        facts={[
          ['Department', department?.name ?? NOT_SET],
          ['Specialty', specialty ?? NOT_SET],
          ['Qualification', qualification ?? NOT_SET],
          ['Council registration', registrationNo ?? NOT_SET],
          ['Room', room ?? NOT_SET],
          ['Phone', phone ?? NOT_SET],
          ['Per appointment', `${slotMinutes} minutes`],
          ['Fee before tax', consultationFee ? formatMoney(consultationFee) : 'Free'],
          ['Follow-up', describeFollowUps(doctor) ?? 'Full fee'],
        ]}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {can('hr:manage') && <Button color="inherit" component={RouterLink} to={staffMemberPath(id)}>Job, papers and pay</Button>}
            {canEdit && <Button variant="outlined" onClick={edit} disabled={!departments}>Edit</Button>}
            {can('appointment:book') && <Button variant="contained" onClick={() => navigate(ROUTES.NEW_APPOINTMENT, { state: { doctorId: id } })}>Book</Button>}
          </Box>
        }
      />
      {departmentsError && <Alert severity="error" sx={{ mb: 2.5 }}>{departmentsError.message}</Alert>}
      {away && <Alert severity="warning" sx={{ mb: 2.5 }}>Away: {describeTimeOff(away)}.</Alert>}
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={<HoursPanel key={id} doctor={doctor} canEdit={canEdit} onSaved={dialogs.setNotice} />}
      >
        {can('appointment:view') && <TodayPanel doctorId={id} />}
        <TimeOffPanel key={id} doctor={doctor} canEdit={canEdit} dialogs={dialogs} />
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default DoctorPage
