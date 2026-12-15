import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import LabBench from '../../components/lab/LabBench.jsx'
import LabDesk from '../../components/lab/LabDesk.jsx'
import { describeBed } from '../../constants/admission.js'
import { GENDER_LABELS } from '../../constants/booking.js'
import { LAB_STATUS } from '../../constants/lab.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useLabOrder } from '../../hooks/useLab.js'
import { ageFrom, formatDay, formatTime } from '../../utils/hospitalTime.js'

/** One lab order: the lab works on it here, the front desk takes the payment. */
function LabOrderPage() {
  const { orderId } = useParams()
  const { can } = useAuth()
  const { data: order, isPending, error } = useLabOrder(orderId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient } = order
  const age = ageFrom(patient.dateOfBirth)

  return (
    <Box sx={{ maxWidth: can('lab:work') ? 820 : 560, mx: 'auto', '@media print': { maxWidth: 'none' } }}>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 0.5 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.2rem', md: '2.75rem' } }}>{patient.name}</Typography>
          <StatusChip status={order.status} meta={LAB_STATUS} />
        </Box>
        <Typography color="text.secondary">
          {[age === null ? null : `${age} years`, GENDER_LABELS[patient.gender], `Patient no. ${patient.patientNo}`].filter(Boolean).join(' · ')}
        </Typography>
        {order.stay && <Typography sx={{ fontWeight: 600 }}>Admitted: {describeBed(order.stay)}</Typography>}
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>
          Ordered by {order.orderedBy}, {formatDay(order.createdAt)}, {formatTime(order.createdAt)}
        </Typography>
        {order.isUrgent && order.status !== 'DONE' && order.status !== 'CANCELLED' && <Alert severity="error" sx={{ mb: 2 }}>Urgent</Alert>}
        {order.note && <Alert severity="info" sx={{ mb: 2 }}>{order.note}</Alert>}
      </Box>
      {can('lab:work') ? <LabBench order={order} /> : <LabDesk order={order} />}
    </Box>
  )
}

export default LabOrderPage
