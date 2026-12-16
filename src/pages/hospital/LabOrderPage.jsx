import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import LabBench from '../../components/lab/LabBench.jsx'
import LabDesk from '../../components/lab/LabDesk.jsx'
import { describeBed } from '../../constants/admission.js'
import { LAB_STATUS } from '../../constants/lab.js'
import { patientFacts } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useLabOrder } from '../../hooks/useLab.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** One lab order: the lab works on it here, the front desk takes the payment. */
function LabOrderPage() {
  const { orderId } = useParams()
  const { can } = useAuth()
  const { data: order, isPending, error } = useLabOrder(orderId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient } = order

  return (
    <Box>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          name={patient.name}
          status={<StatusChip status={order.status} meta={LAB_STATUS} />}
          facts={[
            ...patientFacts(patient),
            ['Bed', order.stay && describeBed(order.stay)],
            ['Ordered by', order.orderedBy],
            ['Ordered', `${formatDay(order.createdAt)}, ${formatTime(order.createdAt)}`],
          ]}
        />
        {order.isUrgent && order.status !== 'DONE' && order.status !== 'CANCELLED' && <Alert severity="error" sx={{ mb: 2 }}>Urgent</Alert>}
        {order.note && <Alert severity="info" sx={{ mb: 2 }}>{order.note}</Alert>}
      </Box>
      {can('lab:work') ? <LabBench order={order} /> : <LabDesk order={order} />}
    </Box>
  )
}

export default LabOrderPage
