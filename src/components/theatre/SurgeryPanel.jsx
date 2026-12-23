import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { planFields, planPayload, SURGERY_STATUS } from '../../constants/theatre.js'
import { surgeryPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { usePlanningOptions, usePlanSurgery, useSurgeries } from '../../hooks/useTheatre.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

/** A stay's operations, and planning one. */
function SurgeryPanel({ admissionId, canPlan }) {
  const { user } = useAuth()
  const { data: surgeries, error } = useSurgeries({ admissionId })
  const options = usePlanningOptions(canPlan)
  const plan = usePlanSurgery()
  const [planning, setPlanning] = useState(null) // { requestKey, startsAt }
  const requestKey = planning?.requestKey
  const hasRooms = options.data?.rooms.length > 0

  return (
    <Panel
      title="Operations"
      action={
        canPlan &&
        hasRooms && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              plan.reset()
              setPlanning({ requestKey: newRequestKey(), startsAt: toLocalInput() })
            }}
          >
            Plan
          </Button>
        )
      }
    >
      {error && <Alert severity="error">{error.message}</Alert>}
      {surgeries?.length === 0 && <Typography color="textSecondary">{canPlan && options.data && !hasRooms ? 'None. An admin adds the operating rooms first.' : 'None.'}</Typography>}
      {surgeries?.map((surgery) => (
        <Box key={surgery.id} sx={{ py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
            <Link component={RouterLink} to={surgeryPath(surgery.id)} sx={{ fontWeight: 600 }}>{surgery.operation}</Link>
            <StatusChip status={surgery.status} meta={SURGERY_STATUS} />
          </Box>
          <Typography variant="body2" color="textSecondary">{[formatMoment(surgery.startsAt), surgery.room.name, surgery.surgeon.name].join(' · ')}</Typography>
        </Box>
      ))}
      {planning && (
        <FormDialog
          title="Plan an operation"
          fields={planFields(options.data)}
          initialValues={{ isEmergency: 'false', minutes: 60, surgeonId: user.id, startsAt: planning.startsAt }}
          mutation={plan}
          toPayload={(values) => ({ ...planPayload(values), startsAt: toMoment(values.startsAt), admissionId, requestKey })}
          submitLabel="Plan operation"
          onClose={() => setPlanning(null)}
          onSaved={() => setPlanning(null)}
        />
      )}
    </Panel>
  )
}

export default SurgeryPanel
