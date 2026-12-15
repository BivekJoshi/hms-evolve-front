import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PaymentDialog from '../billing/PaymentDialog.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { describeBed } from '../../constants/admission.js'
import { CANCEL_LAB_FIELDS, SAMPLE_TYPES } from '../../constants/lab.js'
import { billPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCancelLabOrder, usePayLabOrder, usePutOnStay } from '../../hooks/useLab.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** The front desk's side of an order: what it costs, and taking the payment. */
function LabDesk({ order }) {
  const { can } = useAuth()
  const pay = usePayLabOrder()
  const cancel = useCancelLabOrder()
  const putOnStay = usePutOnStay()
  const [dialog, setDialog] = useState(null) // 'pay' | 'cancel' | null
  const { id, status, tests, amountDue, paidBill, admissionId, stay } = order
  const isUnpaid = status === 'UNPAID'
  const close = () => setDialog(null)

  return (
    <Panel title={order.testCount === 1 ? '1 test' : `${order.testCount} tests`}>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mb: 2 }}>
        {tests.map((test) => (
          <Box component="li" key={test.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
            <Typography>
              {test.name}
              {test.sample && ` (${SAMPLE_TYPES[test.sample].toLowerCase()})`}
            </Typography>
            <Typography sx={{ fontWeight: 600 }}>{formatMoney(test.price)}</Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'grid', gap: 1.25 }}>
        {isUnpaid && <Alert severity="warning">{formatMoney(amountDue)} is not paid yet. The lab waits for the payment.</Alert>}
        {status === 'WAITING' && !admissionId && <Alert severity="success">Paid. Send the patient to the lab.</Alert>}
        {admissionId && status !== 'CANCELLED' && <Alert severity="info">On the bill of the hospital stay. Nothing to pay now.</Alert>}
        {putOnStay.isError && <Alert severity="error">{putOnStay.error.message}</Alert>}
        {isUnpaid && stay && can('admission:manage') && (
          <Button variant="contained" size="large" onClick={() => putOnStay.mutate({ id })} loading={putOnStay.isPending}>
            Put on the hospital stay ({describeBed(stay)})
          </Button>
        )}
        {status === 'CANCELLED' && paidBill && <Alert severity="warning">These tests were paid for. {can('bill:refund') ? 'Open the receipt to refund them.' : 'An admin or accountant can refund them.'}</Alert>}
        {isUnpaid && can('bill:create') && (
          <Button variant={stay ? 'outlined' : 'contained'} size="large" onClick={() => setDialog('pay')}>
            Take payment
          </Button>
        )}
        {paidBill && can('bill:view') && (
          <Button variant="outlined" color="inherit" component={RouterLink} to={billPath(paidBill.id)}>
            Open receipt
          </Button>
        )}
        {(isUnpaid || status === 'WAITING') && can('lab:order') && (
          <Button color="error" onClick={() => setDialog('cancel')}>
            Cancel order
          </Button>
        )}
      </Box>
      {dialog === 'pay' && (
        <PaymentDialog
          patientId={order.patient.id}
          patientName={order.patient.name}
          lines={tests.map((test) => ({ kind: 'LAB', description: test.name, quantity: 1, unitPrice: test.price }))}
          mutation={pay}
          toRequest={(payment) => ({ id, payment })}
          submitLabel="Take payment"
          onClose={close}
          onSaved={close}
        />
      )}
      {dialog === 'cancel' && (
        <FormDialog
          title="Cancel this order?"
          text={paidBill ? 'It is already paid for. The money has to be refunded separately.' : admissionId ? 'It is taken off the bill of the hospital stay.' : undefined}
          fields={CANCEL_LAB_FIELDS}
          mutation={cancel}
          toPayload={(values) => ({ id, ...values })}
          submitLabel="Cancel order"
          onClose={close}
          onSaved={close}
        />
      )}
    </Panel>
  )
}

export default LabDesk
