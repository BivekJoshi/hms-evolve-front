import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import OrderTestsDialog from '../lab/OrderTestsDialog.jsx'
import ResultsTable from '../lab/ResultsTable.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CANCEL_LAB_FIELDS, LAB_STATUS, SAMPLE_TYPES } from '../../constants/lab.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay } from '../../utils/hospitalTime.js'

/**
 * The patient's lab tests: this visit's or stay's first, whatever their stage, then
 * earlier results. `belongsHere(order)` tells them apart, `here` names it, and
 * `order` and `cancel` save to the visit or stay `id`. With a page of its own it is
 * `wide`: orders side by side, with who made them. `onPrint(order)` prints a report.
 */
function LabPanel({ id, orders, canOrder, belongsHere, here, note, wide = false, onPrint, order, cancel }) {
  const [ordering, setOrdering] = useState(false)
  const [cancelling, setCancelling] = useState(null) // the order
  const cancellingId = cancelling?.id

  return (
    <Panel
      title="Lab tests"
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
            Order tests
          </Button>
        )
      }
    >
      {orders.length === 0 && <Typography color="textSecondary">None.</Typography>}
      <Box sx={{ display: 'grid', gap: 2, ...(wide && { columnGap: 4, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'start' }) }}>
        {orders.map((item) => {
          const isHere = belongsHere(item)
          const hasStarted = item.samples.some((sample) => !sample.rejectedAt)
          const spoilt = item.samples.filter((sample) => sample.rejectedAt && !item.samples.some((later) => later.type === sample.type && later.id > sample.id))
          return (
            <Box key={item.id} sx={{ pt: 1.5, borderTop: `1px solid ${tokens.line}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Typography variant="body2" color="textSecondary">{isHere && here ? here : [formatDay(item.createdAt), wide && item.orderedBy].filter(Boolean).join(', ')}</Typography>
                {item.status !== 'DONE' && <StatusChip status={item.status} meta={LAB_STATUS} />}
              </Box>
              {item.status === 'WAITING' && spoilt.map((sample) => (
                <Typography key={sample.id} variant="body2" color="error" sx={{ mb: 1 }}>{SAMPLE_TYPES[sample.type]} sample can’t be used: {sample.rejectReason}</Typography>
              ))}
              {item.tests.map((test) => (
                <Box key={test.id} sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 600 }}>{test.name}</Typography>
                  {test.report && <ResultsTable report={test.report} />}
                  {!test.report && test.outsideLab && <Typography variant="body2" color="textSecondary">Sent to {test.outsideLab}</Typography>}
                  {test.replaced.map((report) => (
                    <Box key={report.version} sx={{ mt: 1 }}>
                      <ResultsTable report={report} isReplaced />
                    </Box>
                  ))}
                </Box>
              ))}
              {onPrint && item.tests.some((test) => test.report) && (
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
        <OrderTestsDialog
          title="Order lab tests"
          mutation={order}
          toRequest={(values) => ({ id, ...values })}
          onClose={() => setOrdering(false)}
          onSaved={() => setOrdering(false)}
        />
      )}
      {cancelling && (
        <FormDialog
          title="Cancel these tests?"
          text={cancelling.admissionId ? 'They are taken off the bill of the hospital stay.' : cancelling.status === 'WAITING' ? 'They may already be paid for. An admin or accountant can refund that.' : undefined}
          fields={CANCEL_LAB_FIELDS}
          mutation={cancel}
          toPayload={(values) => ({ id, orderId: cancellingId, ...values })}
          submitLabel="Cancel tests"
          onClose={() => setCancelling(null)}
          onSaved={() => setCancelling(null)}
        />
      )}
    </Panel>
  )
}

export default LabPanel
