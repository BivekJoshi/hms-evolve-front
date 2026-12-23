import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import StayDoctorDialog from './StayDoctorDialog.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import { NO_NURSE } from '../../constants/admission.js'
import { useSetHomeDay, useSetNurse, useSetStayDoctor } from '../../hooks/useAdmissions.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useNurses } from '../../hooks/useWardChart.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

function Row({ label, value, action }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, py: 1, borderTop: `1px solid ${tokens.lineSoft}` }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="textSecondary">{label}</Typography>
        <Typography sx={{ fontWeight: 600, color: value ? 'text.primary' : 'text.secondary' }}>{value ?? 'Not set'}</Typography>
      </Box>
      {action}
    </Box>
  )
}

/** Which doctor and nurse look after the patient, and the day they will probably go home. */
function StayPlanPanel({ admission }) {
  const { user, can } = useAuth()
  const nurses = useNurses()
  const setNurse = useSetNurse()
  const takeOn = useSetNurse()
  const takeOver = useSetStayDoctor()
  const [choosingDoctor, setChoosingDoctor] = useState(false)
  const dialogs = useFormDialog({ nurse: setNurse, home: useSetHomeDay() })
  const { id, doctor, nurse, homeOn } = admission
  const nurseId = nurse?.id
  const isMine = nurseId === user.id

  const chooseNurse = () =>
    dialogs.open('nurse', {
      title: 'Who looks after this patient?',
      fields: [{ name: 'nurseId', label: 'Nurse', type: 'select', full: true, required: true, options: [...(nurses.data ?? []).map((row) => ({ value: String(row.id), label: row.name })), { value: NO_NURSE, label: 'Nobody in particular' }] }],
      initialValues: { nurseId: nurseId ?? NO_NURSE },
      toPayload: (values) => ({ id, nurseId: values.nurseId === NO_NURSE ? null : Number(values.nurseId) }),
      submitLabel: 'Save',
    })
  const chooseDay = () =>
    dialogs.open('home', {
      title: 'When will the patient probably go home?',
      text: 'The front desk sees it too, to know when the bed is free.',
      fields: [{ name: 'homeOn', label: 'Day', type: 'date', full: true, min: hospitalDay(), hint: 'Leave empty if nobody can tell yet' }],
      initialValues: { homeOn },
      toPayload: (values) => ({ id, homeOn: values.homeOn || null }),
      submitLabel: 'Save',
    })

  return (
    <Panel title="Plan">
      {can('consultation:write') && (
        <Row
          label="Doctor"
          value={doctor.name}
          action={
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {doctor.id !== user.id && (
                <Button size="small" variant="contained" loading={takeOver.isPending} onClick={() => takeOver.mutate({ id, doctorId: user.id })}>
                  I do
                </Button>
              )}
              <Button size="small" onClick={() => setChoosingDoctor(true)} aria-label="Change doctor">Change</Button>
            </Box>
          }
        />
      )}
      <Row
        label="Nurse"
        value={nurse?.name}
        action={
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {user.role === 'NURSE' && !isMine && (
              <Button size="small" variant="contained" loading={takeOn.isPending} onClick={() => takeOn.mutate({ id, nurseId: user.id })}>
                I do
              </Button>
            )}
            <Button size="small" onClick={chooseNurse} disabled={nurses.isPending} aria-label="Change nurse">Change</Button>
          </Box>
        }
      />
      <Row label="Probably goes home" value={homeOn && formatDay(homeOn)} action={<Button size="small" onClick={chooseDay} aria-label="Change the day">Change</Button>} />
      {(takeOn.error ?? takeOver.error) && <Typography variant="body2" color="error">{(takeOn.error ?? takeOver.error).message}</Typography>}
      <FormDialogs {...dialogs} />
      {choosingDoctor && <StayDoctorDialog admission={admission} onClose={() => setChoosingDoctor(false)} />}
    </Panel>
  )
}

export default StayPlanPanel
