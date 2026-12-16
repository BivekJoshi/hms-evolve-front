import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import ImagingReport from '../imaging/ImagingReport.jsx'
import OrderImagingDialog from '../imaging/OrderImagingDialog.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { IMAGING_STATUS } from '../../constants/imaging.js'
import { CANCEL_LAB_FIELDS } from '../../constants/lab.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay } from '../../utils/hospitalTime.js'

/** The patient's X-rays and scans, laid out like LabPanel: what was ordered here, then earlier reports. */
function ImagingPanel({ id, orders, canOrder, belongsHere, here, note, wide = false, onPrint, order, cancel }) {
  const [ordering, setOrdering] = useState(false)
  const [cancelling, setCancelling] = useState(null) // the order
  const cancellingId = cancelling?.id

  return (
    <Panel
      title="X-rays and scans"
      note={note}
      action={
        canOrder && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              order.reset()
              setOrdering(true)
            }}
          >
            Order
          </Button>
        )
      }
    >
      {orders.length === 0 && <Typography color="textSecondary">None.</Typography>}
      <Box sx={{ display: 'grid', gap: 2, ...(wide && { columnGap: 4, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'start' }) }}>
        {orders.map((item) => {
          const isHere = belongsHere(item)
          const hasStarted = item.studies.some((study) => study.takenAt)
          return (
            <Box key={item.id} sx={{ pt: 1.5, borderTop: `1px solid ${tokens.line}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Typography variant="body2" color="textSecondary">{isHere && here ? here : [formatDay(item.createdAt), wide && item.orderedBy].filter(Boolean).join(', ')}</Typography>
                {item.status !== 'DONE' && <StatusChip status={item.status} meta={IMAGING_STATUS} />}
              </Box>
              {item.studies.map((study) => (
                <Box key={study.id} sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 600 }}>{study.name}</Typography>
                  {study.report && <ImagingReport report={study.report} />}
                  {study.replaced.map((report) => (
                    <Box key={report.version} sx={{ mt: 1 }}>
                      <ImagingReport report={report} isReplaced />
                    </Box>
                  ))}
                </Box>
              ))}
              {onPrint && item.studies.some((study) => study.report) && (
                <Button size="small" color="inherit" startIcon={<PrintOutlined />} onClick={() => onPrint(item)} sx={{ ml: -0.5 }}>
                  Print report
                </Button>
              )}
              {isHere && canOrder && !hasStarted && (item.status === 'UNPAID' || item.status === 'WAITING') && (
                <Button
                  size="small"
                  color="error"
                  onClick={() => {
                    cancel.reset()
                    setCancelling(item)
                  }}
                >
                  Cancel order
                </Button>
              )}
            </Box>
          )
        })}
      </Box>
      {ordering && (
        <OrderImagingDialog
          title="Order an X-ray or scan"
          mutation={order}
          toRequest={(values) => ({ id, ...values })}
          onClose={() => setOrdering(false)}
          onSaved={() => setOrdering(false)}
        />
      )}
      {cancelling && (
        <FormDialog
          title="Cancel this order?"
          text={cancelling.admissionId ? 'It is taken off the bill of the hospital stay.' : cancelling.status === 'WAITING' ? 'It may already be paid for. An admin or accountant can refund that.' : undefined}
          fields={CANCEL_LAB_FIELDS}
          mutation={cancel}
          toPayload={(values) => ({ id, orderId: cancellingId, ...values })}
          submitLabel="Cancel order"
          onClose={() => setCancelling(null)}
          onSaved={() => setCancelling(null)}
        />
      )}
    </Panel>
  )
}

export default ImagingPanel
