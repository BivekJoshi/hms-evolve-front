import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Receipt from '../../components/billing/Receipt.jsx'
import ActionRow from '../../components/common/ActionRow.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { REASON_FIELD, refundMethodField, toRefund } from '../../constants/billing.js'
import { BACK_TO_STOCK_FIELD, toWitness } from '../../constants/pharmacy.js'
import { admissionPath, appointmentPath, imagingOrderPath, labOrderPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBill, useRefundBill } from '../../hooks/useBilling.js'
import { useWitnessFields } from '../../hooks/useControlled.js'
import { useReturnMedicines } from '../../hooks/usePharmacy.js'
import { formatMoney } from '../../utils/format.js'

/** One bill: its receipt, and giving the money back. Only the receipt prints. */
function BillPage() {
  const { billId } = useParams()
  const { can } = useAuth()
  const { data: bill, isPending, error } = useBill(billId)
  const refund = useRefundBill()
  const takeBack = useReturnMedicines()
  const [refunding, setRefunding] = useState(false)
  const moreFields = useWitnessFields()

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const moneyFields = [refundMethodField(bill), REASON_FIELD].filter(Boolean)
  const toDeposit = bill.fromDeposit > 0 ? ` ${formatMoney(bill.fromDeposit)} goes back to the patient's deposit.` : ''

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader title={`Bill ${bill.billNo}`} status={bill.refund && <StatusChip status="REFUNDED" meta={{ REFUNDED: { label: 'Refunded', color: 'error' } }} />} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 340px' }, gap: 2.5, alignItems: 'start', '@media print': { display: 'block' } }}>
        <Box sx={{ '@media print': { display: 'none' } }}>
          <Panel title="Actions">
            <ActionRow>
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
              {bill.imagingOrderId && can('imaging:view') && (
                <Button variant="outlined" color="inherit" component={RouterLink} to={imagingOrderPath(bill.imagingOrderId)}>
                  Open radiology order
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
                <Typography variant="body2" color="textSecondary">The pharmacist takes medicines back and refunds them.</Typography>
              )}
            </ActionRow>
          </Panel>
        </Box>
        <Receipt bill={bill} />
      </Box>
      {refunding && bill.isPharmacy && (
        <FormDialog
          title={`Take everything back and refund ${formatMoney(bill.total)}?`}
          text={`Everything on this bill comes back. A prescription it was for can be filled again.${toDeposit}`}
          fields={[BACK_TO_STOCK_FIELD, ...moneyFields]}
          initialValues={{ method: bill.method }}
          mutation={takeBack}
          toPayload={(values) => ({ id: billId, ...toRefund(values), ...toWitness(values), backToStock: values.backToStock === 'true' })}
          moreFields={moreFields}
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
    </>
  )
}

export default BillPage
