import { useState } from 'react'
import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import WeeklyHours from '../../components/booking/WeeklyHours.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { TIME_OFF_FIELDS } from '../../constants/booking.js'
import { useAddTimeOff, useDoctor, useRemoveTimeOff, useUpdateDoctor } from '../../hooks/useDoctors.js'
import { useDepartments } from '../../hooks/useStaff.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime, toMoment } from '../../utils/hospitalTime.js'

const panel = { p: { xs: 2, md: 3 }, borderColor: tokens.line }

/** The profile and the week, saved together in one request. */
function DoctorForm({ doctor, departments }) {
  const [values, setValues] = useState(() => ({
    departmentId: doctor.department?.id ?? '',
    specialty: doctor.specialty ?? '',
    qualification: doctor.qualification ?? '',
    registrationNo: doctor.registrationNo ?? '',
    room: doctor.room ?? '',
    slotMinutes: String(doctor.slotMinutes),
    consultationFee: String(doctor.consultationFee),
  }))
  const [hours, setHours] = useState(doctor.hours)
  const save = useUpdateDoctor()

  // A department that was turned off stays choosable for a doctor already in it.
  const choices = departments.filter((department) => department.isActive || department.id === doctor.department?.id)
  const fields = [
    { name: 'departmentId', label: 'Department', type: 'select', options: [{ value: '', label: 'None' }, ...choices.map(({ id, name }) => ({ value: id, label: name }))] },
    { name: 'specialty', label: 'Specialty', hint: 'For example, Cardiologist' },
    { name: 'qualification', label: 'Qualification', hint: 'For example, MBBS, MD' },
    { name: 'registrationNo', label: 'Council registration number' },
    { name: 'room', label: 'Room', hint: 'Shown in the waiting room when a patient is called' },
    { name: 'slotMinutes', label: 'Minutes per appointment', type: 'number', min: 5 },
    { name: 'consultationFee', label: 'Consultation fee (NPR)', type: 'number', min: 0, step: 0.01, hint: 'Before tax. 0 means free: no payment before check-in' },
  ]

  const handleSubmit = (event) => {
    event.preventDefault()
    save.mutate({ id: doctor.id, ...values, departmentId: values.departmentId || null, hours })
  }

  return (
    <Paper component="form" noValidate onSubmit={handleSubmit} variant="outlined" sx={panel}>
      <FormFieldGrid
        fields={fields}
        values={values}
        onChange={(name, value) => {
          setValues((current) => ({ ...current, [name]: value }))
          save.reset()
        }}
        disabled={save.isPending}
      />
      <Typography variant="h3" component="h2" sx={{ mt: 4, mb: 0.5 }}>
        Weekly hours
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
        Patients can be booked within these times. Appointments already booked stay as they are.
      </Typography>
      <WeeklyHours
        hours={hours}
        onChange={(next) => {
          setHours(next)
          save.reset()
        }}
        disabled={save.isPending}
      />
      <Box sx={{ pt: 2.5, borderTop: `1px solid ${tokens.line}` }}>
        {save.isError && <Alert severity="error" sx={{ mb: 2 }}>{save.error.message}</Alert>}
        {save.isSuccess && <Alert severity="success" sx={{ mb: 2 }}>{save.data.message}</Alert>}
        <Button type="submit" variant="contained" size="large" loading={save.isPending}>
          Save doctor
        </Button>
      </Box>
    </Paper>
  )
}

function TimeOff({ doctor }) {
  const [adding, setAdding] = useState(false)
  const add = useAddTimeOff()
  const remove = useRemoveTimeOff()
  const affected = add.data?.bookedDuring ?? 0

  return (
    <Paper variant="outlined" sx={panel}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 1 }}>
        <Typography variant="h3" component="h2">Time off</Typography>
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          onClick={() => {
            add.reset()
            setAdding(true)
          }}
        >
          Add time off
        </Button>
      </Box>
      {affected > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {affected} booked {affected === 1 ? 'appointment falls' : 'appointments fall'} in this time off. Reschedule {affected === 1 ? 'it' : 'them'} from the
          Appointments page.
        </Alert>
      )}
      {remove.isError && <Alert severity="error" sx={{ mb: 2 }}>{remove.error.message}</Alert>}
      {doctor.timeOff.length === 0 && <Typography color="textSecondary">None planned.</Typography>}
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {doctor.timeOff.map((item) => (
          <Box component="li" key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
            <Box sx={{ flex: 1 }}>
              <Typography>
                {formatDay(item.startsAt)}, {formatTime(item.startsAt)} – {formatDay(item.endsAt)}, {formatTime(item.endsAt)}
              </Typography>
              {item.reason && <Typography variant="body2" color="textSecondary">{item.reason}</Typography>}
            </Box>
            <IconButton
              aria-label={`Remove time off from ${formatDay(item.startsAt)}`}
              onClick={() => remove.mutate({ doctorId: doctor.id, id: item.id })}
              disabled={remove.isPending}
            >
              <DeleteOutlined fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Box>
      {adding && (
        <FormDialog
          title="Add time off"
          fields={TIME_OFF_FIELDS}
          mutation={add}
          toPayload={(values) => ({ doctorId: doctor.id, reason: values.reason, startsAt: toMoment(values.startsAt), endsAt: toMoment(values.endsAt) })}
          submitLabel="Add time off"
          onClose={() => setAdding(false)}
          onSaved={() => setAdding(false)}
        />
      )}
    </Paper>
  )
}

function DoctorPage() {
  const { doctorId } = useParams()
  const doctor = useDoctor(doctorId)
  const departments = useDepartments()
  const error = doctor.error ?? departments.error

  if (error) return <Alert severity="error">{error.message}</Alert>
  if (doctor.isPending || departments.isPending) return <PageLoader />

  return (
    <Box>
      <PageHeader title={doctor.data.name} />
      <Columns side={<TimeOff doctor={doctor.data} />}>
        <DoctorForm key={doctor.data.id} doctor={doctor.data} departments={departments.data} />
      </Columns>
    </Box>
  )
}

export default DoctorPage
