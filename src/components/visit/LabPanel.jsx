import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import OrderTestsDialog from '../lab/OrderTestsDialog.jsx'
import ResultsTable from '../lab/ResultsTable.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { CANCEL_LAB_FIELDS, LAB_STATUS } from '../../constants/lab.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay } from '../../utils/hospitalTime.js'

/**
 * The patient's lab tests: this visit's or stay's first, whatever their stage, then
 * earlier results. `belongsHere(order)` tells them apart, `here` names it, and
 * `order` and `cancel` save to the visit or stay `id`.
 */
function LabPanel({ id, orders, canOrder, belongsHere, here, order, cancel }) {
  const [ordering, setOrdering] = useState(false)
  const [cancelling, setCancelling] = useState(null) // the order
  const cancellingId = cancelling?.id

  return (
    <Panel
      title="Lab tests"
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
      <Box sx={{ display: 'grid', gap: 2 }}>
        {orders.map((item) => {
          const isHere = belongsHere(item)
          const hasStarted = item.samples.some((sample) => !sample.rejectedAt)
          return (
            <Box key={item.id} sx={{ pt: 1.5, borderTop: `1px solid ${tokens.line}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                <Typography variant="body2" color="textSecondary">{isHere ? here : formatDay(item.createdAt)}</Typography>
                {item.status !== 'DONE' && <StatusChip status={item.status} meta={LAB_STATUS} />}
              </Box>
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
