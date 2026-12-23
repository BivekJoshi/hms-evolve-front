import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AdmitDialog from './AdmitDialog.jsx'
import MoveDialog from './MoveDialog.jsx'
import StayDoctorDialog from './StayDoctorDialog.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CANCEL_STAY_FIELDS, describeBed } from '../../constants/admission.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCancelAdmission } from '../../hooks/useAdmissions.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

const moment = (value) => `${formatDay(value)}, ${formatTime(value)}`

/** The front desk's side of the bed: give one, move, name another doctor, or cancel. */
function StayBed({ admission }) {
  const { can } = useAuth()
  const cancel = useCancelAdmission()
  const [dialog, setDialog] = useState(null) // 'admit' | 'move' | 'doctor' | 'cancel' | null
  const { id, status, stays, note, cancelReason } = admission
  const close = () => setDialog(null)
  const canManage = can('admission:manage')

  return (
    <Panel title="Bed">
      {note && <Typography sx={{ mb: 1 }}>{note}</Typography>}
      {status === 'REQUESTED' && <Typography color="textSecondary">No bed yet.</Typography>}
      {status === 'CANCELLED' && <Typography color="textSecondary">Cancelled.{cancelReason && ` ${cancelReason}`}</Typography>}
      {stays.toReversed().map((stay) => (
        <Box key={stay.id} sx={{ mb: 1 }}>
          <Typography sx={{ fontWeight: stay.endedAt ? 400 : 700 }}>{describeBed(stay)}</Typography>
          <Typography variant="body2" color="textSecondary">
            {formatMoney(stay.dailyPrice)} a day, from {moment(stay.startedAt)}
            {stay.endedAt && ` to ${moment(stay.endedAt)}`}
          </Typography>
        </Box>
      ))}
      {canManage && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.5 }}>
          {status === 'REQUESTED' && (
            <Button variant="contained" onClick={() => setDialog('admit')}>
              Give a bed
            </Button>
          )}
          {status === 'ADMITTED' && (
            <Button variant="outlined" onClick={() => setDialog('move')}>
              Move to another bed
            </Button>
          )}
          {status === 'ADMITTED' && (
            <Button variant="outlined" color="inherit" onClick={() => setDialog('doctor')}>
              Change doctor
            </Button>
          )}
          {(status === 'REQUESTED' || status === 'ADMITTED') && (
            <Button
              color="error"
              onClick={() => {
                cancel.reset()
                setDialog('cancel')
              }}
            >
              Cancel admission
            </Button>
          )}
        </Box>
      )}
      {dialog === 'admit' && <AdmitDialog request={admission} onClose={close} onSaved={close} />}
      {dialog === 'move' && <MoveDialog admission={admission} onClose={close} />}
      {dialog === 'doctor' && <StayDoctorDialog admission={admission} onClose={close} />}
      {dialog === 'cancel' && (
        <FormDialog
          title="Cancel this admission?"
          text={status === 'ADMITTED' ? 'Only if the patient was admitted by mistake and nothing has been done yet. A deposit stays the patient\'s.' : 'The doctor can ask for a bed again.'}
          fields={CANCEL_STAY_FIELDS}
          mutation={cancel}
          toPayload={(values) => ({ id, ...values })}
          submitLabel="Cancel admission"
          onClose={close}
          onSaved={close}
        />
      )}
    </Panel>
  )
}

export default StayBed
