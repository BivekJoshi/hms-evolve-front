import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Receipt from '../../components/billing/Receipt.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { REASON_FIELD, refundMethodField, toRefund } from '../../constants/billing.js'
import { BACK_TO_STOCK_FIELD } from '../../constants/pharmacy.js'
import { admissionPath, appointmentPath, labOrderPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBill, useRefundBill } from '../../hooks/useBilling.js'
import { useReturnMedicines } from '../../hooks/usePharmacy.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** One bill: its receipt, and giving the money back. Only the receipt prints. */
function BillPage() {
  const { billId } = useParams()
  const { can } = useAuth()
  const { data: bill, isPending, error } = useBill(billId)
  const refund = useRefundBill()
  const takeBack = useReturnMedicines()
  const [refunding, setRefunding] = useState(false)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const moneyFields = [refundMethodField(bill), REASON_FIELD].filter(Boolean)
  const toDeposit = bill.fromDeposit > 0 ? ` ${formatMoney(bill.fromDeposit)} goes back to the patient's deposit.` : ''

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '340px 320px' }, gap: 3, alignItems: 'start', justifyContent: 'center', '@media print': { display: 'block' } }}>
      <Receipt bill={bill} />
      <Paper variant="outlined" sx={{ p: 3, borderColor: tokens.line, borderRadius: 3, display: 'grid', gap: 1.25, '@media print': { display: 'none' } }}>
        <Typography variant="h3" component="h1">Bill {bill.billNo}</Typography>
        {bill.refund && (
          <Alert severity="info">
            {formatMoney(bill.refund.amount)} refunded by {bill.refund.createdBy}. {bill.refund.reason}
            {bill.refund.toDeposit > 0 && ` (${formatMoney(bill.refund.toDeposit)} went back to the deposit.)`}
          </Alert>
        )}
        <Button variant="contained" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>
          Print receipt
        </Button>
        {bill.appointmentId && can('appointment:view') && (
          <Button variant="outlined" color="inherit" component={RouterLink} to={appointmentPath(bill.appointmentId)}>
            Open ticket
          </Button>
        )}
        {bill.labOrderId && can('lab:view') && (
          <Button variant="outlined" color="inherit" component={RouterLink} to={labOrderPath(bill.labOrderId)}>
            Open lab order
          </Button>
        )}
        {bill.admissionId && can('admission:view') && (
          <Button variant="outlined" color="inherit" component={RouterLink} to={admissionPath(bill.admissionId)}>
            Open hospital stay
          </Button>
        )}
        {!bill.refund && can(bill.isPharmacy ? 'pharmacy:dispense' : 'bill:refund') && (
          <Button color="error" onClick={() => setRefunding(true)}>
            {bill.isPharmacy ? 'Take medicines back' : 'Refund'}
          </Button>
        )}
        {!bill.refund && bill.isPharmacy && !can('pharmacy:dispense') && can('bill:refund') && (
          <Typography variant="body2" color="text.secondary">The pharmacist takes medicines back and refunds them.</Typography>
        )}
      </Paper>
      {refunding && bill.isPharmacy && (
        <FormDialog
          title={`Take everything back and refund ${formatMoney(bill.total)}?`}
          text={`Everything on this bill comes back. A prescription it was for can be filled again.${toDeposit}`}
          fields={[BACK_TO_STOCK_FIELD, ...moneyFields]}
          initialValues={{ method: bill.method }}
          mutation={takeBack}
          toPayload={(values) => ({ id: billId, ...toRefund(values), backToStock: values.backToStock === 'true' })}
          submitLabel="Take back and refund"
          onClose={() => setRefunding(false)}
          onSaved={() => setRefunding(false)}
        />
      )}
      {refunding && !bill.isPharmacy && (
        <FormDialog
          title={`Refund ${formatMoney(bill.total)}?`}
          text={`The whole amount is given back.${toDeposit}${bill.admissionId ? ' The account of the hospital stay opens again, to be corrected and billed again.' : ''} The bill stays on record, marked as refunded. This can't be undone.`}
          fields={moneyFields}
          initialValues={{ method: bill.method }}
          mutation={refund}
          toPayload={(values) => ({ id: billId, ...toRefund(values) })}
          submitLabel="Refund"
          onClose={() => setRefunding(false)}
          onSaved={() => setRefunding(false)}
        />
      )}
    </Box>
  )
}

export default BillPage
