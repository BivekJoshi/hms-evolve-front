import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PaymentDialog from '../billing/PaymentDialog.jsx'
import ActionRow from '../common/ActionRow.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { describeBed } from '../../constants/admission.js'
import { CANCEL_LAB_FIELDS } from '../../constants/lab.js'
import { billPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/**
 * The front desk's side of a lab or radiology order: what it costs, and taking the
 * payment. `items` is what was ordered, `kind` its kind on a bill, `place` where the
 * patient goes next ("the lab"), and `describe(item)` a few words after its name.
 */
function OrderDesk({ order, items, kind, place, describe, canOrder, pay, cancel, putOnStay }) {
  const { can } = useAuth()
  const [dialog, setDialog] = useState(null) // 'pay' | 'cancel' | null
  const { id, status, amountDue, paidBill, admissionId, stay, isOwed } = order
  const isUnpaid = status === 'UNPAID'
  const isPayable = isUnpaid || isOwed
  const close = () => setDialog(null)

  return (
    <Panel title="Ordered">
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mb: 2 }}>
        {items.map((item) => (
          <Box component="li" key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
            <Box>
              <Typography>{item.name}</Typography>
              {describe(item) && <Typography variant="body2" color="textSecondary">{describe(item)}</Typography>}
            </Box>
            <Typography sx={{ fontWeight: 600 }}>{formatMoney(item.price)}</Typography>
          </Box>
        ))}
      </Box>
      <ActionRow>
        {isUnpaid && <Alert severity="warning">{formatMoney(amountDue)} is not paid yet. Nothing starts before the payment.</Alert>}
        {isOwed && status !== 'CANCELLED' && <Alert severity="info">An emergency: the work doesn’t wait for the payment. {formatMoney(amountDue)} is still to be paid.</Alert>}
        {status === 'WAITING' && !admissionId && !isOwed && <Alert severity="success">Paid. Send the patient to {place}.</Alert>}
        {admissionId && status !== 'CANCELLED' && <Alert severity="info">On the bill of the hospital stay. Nothing to pay now.</Alert>}
        {putOnStay.isError && <Alert severity="error">{putOnStay.error.message}</Alert>}
        {isPayable && stay && can('admission:manage') && (
          <Button variant="contained" size="large" onClick={() => putOnStay.mutate({ id })} loading={putOnStay.isPending}>
            Put on the hospital stay ({describeBed(stay)})
          </Button>
        )}
        {status === 'CANCELLED' && paidBill && <Alert severity="warning">This order was paid for. {can('bill:refund') ? 'Open the receipt to refund it.' : 'An admin or accountant can refund it.'}</Alert>}
        {isPayable && can('bill:create') && (
          <Button variant={stay ? 'outlined' : 'contained'} size="large" onClick={() => setDialog('pay')}>
            Take payment
          </Button>
        )}
        {paidBill && can('bill:view') && (
          <Button variant="outlined" color="inherit" component={RouterLink} to={billPath(paidBill.id)}>
            Open receipt
          </Button>
        )}
        {(isUnpaid || status === 'WAITING') && canOrder && (
          <Button color="error" onClick={() => setDialog('cancel')}>
            Cancel order
          </Button>
        )}
      </ActionRow>
      {dialog === 'pay' && (
        <PaymentDialog
          patientId={order.patient.id}
          patientName={order.patient.name}
          lines={items.map((item) => ({ kind, description: item.name, quantity: 1, unitPrice: item.price }))}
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

export default OrderDesk
