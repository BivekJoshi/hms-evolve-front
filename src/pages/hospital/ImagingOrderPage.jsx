import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import ImagingBench from '../../components/imaging/ImagingBench.jsx'
import ImagingDesk from '../../components/imaging/ImagingDesk.jsx'
import { describeBed } from '../../constants/admission.js'
import { IMAGING_STATUS } from '../../constants/imaging.js'
import { patientFacts } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useImagingOrder } from '../../hooks/useImaging.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** One radiology order: radiology works on it here, the front desk takes the payment. */
function ImagingOrderPage() {
  const { imagingOrderId } = useParams()
  const { can } = useAuth()
  const { data: order, isPending, error } = useImagingOrder(imagingOrderId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  return (
    <Box>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          name={order.patient.name}
          status={<StatusChip status={order.status} meta={IMAGING_STATUS} />}
          facts={[
            ...patientFacts(order.patient),
            ['Bed', order.stay && describeBed(order.stay)],
            ['Ordered by', order.orderedBy],
            ['Ordered', `${formatDay(order.createdAt)}, ${formatTime(order.createdAt)}`],
          ]}
        />
        {order.isUrgent && order.status !== 'DONE' && order.status !== 'CANCELLED' && <Alert severity="error" sx={{ mb: 2 }}>Urgent</Alert>}
        {order.note && <Alert severity="info" sx={{ mb: 2 }}>{order.note}</Alert>}
      </Box>
      {can('imaging:work') ? <ImagingBench order={order} /> : <ImagingDesk order={order} />}
    </Box>
  )
}

export default ImagingOrderPage
