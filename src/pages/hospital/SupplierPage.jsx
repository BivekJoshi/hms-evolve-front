import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { PAYMENT_METHODS, SETUP_STATUS } from '../../constants/billing.js'
import { CANCEL_PAYMENT_FIELDS, CREDIT_FIELDS, PAY_SUPPLIER_FIELDS, SUPPLIER_FIELDS } from '../../constants/purchasing.js'
import { deliveryPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCancelSupplierPayment, usePaySupplier, useSupplier, useUpdateSupplier } from '../../hooks/usePurchasing.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

/** Deliveries and payments in one list, newest first. */
function toHistory({ deliveries, payments }) {
  const rows = [
    ...deliveries.map((row) => ({ ...row, key: `d${row.id}`, isDelivery: true, day: row.createdAt })),
    ...payments.map((row) => ({ ...row, key: `p${row.id}`, day: row.paidOn })),
  ]
  return rows.toSorted((a, b) => hospitalDay(b.day).localeCompare(hospitalDay(a.day)) || b.createdAt.localeCompare(a.createdAt))
}

function Entry({ row, onCancel }) {
  const isCancelled = Boolean(row.cancelledAt)
  const what = row.kind === 'CREDIT' ? 'Credit' : `Paid by ${PAYMENT_METHODS[row.method]?.toLowerCase()}`
  const details = row.isDelivery
    ? [row.invoiceNo && `Invoice ${row.invoiceNo}`, row.createdBy]
    : [row.reference, row.note, row.createdBy, isCancelled && `Cancelled by ${row.cancelledBy}: ${row.cancelReason}`]
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
      <Box sx={{ flex: '1 1 220px' }}>
        <Typography sx={{ fontWeight: 600, textDecoration: isCancelled ? 'line-through' : 'none' }}>
          {row.isDelivery ? <Link component={RouterLink} to={deliveryPath(row.id)}>Delivery {row.deliveryNo}</Link> : what}
        </Typography>
        <Typography variant="body2" color="textSecondary">{[formatDay(row.day), ...details].filter(Boolean).join(' · ')}</Typography>
      </Box>
      <Typography sx={{ fontWeight: 700, color: isCancelled ? 'text.secondary' : row.isDelivery ? 'text.primary' : 'primary.main', textDecoration: isCancelled ? 'line-through' : 'none' }}>
        {row.isDelivery ? '+' : '−'} {formatMoney(row.isDelivery ? row.total : row.amount)}
      </Typography>
      {onCancel && !row.isDelivery && !isCancelled && (
        <Button size="small" color="inherit" onClick={() => onCancel(row)}>
          Cancel
        </Button>
      )}
    </Box>
  )
}

/** One supplier: what is owed, why, and paying it. */
function SupplierPage() {
  const { supplierId } = useParams()
  const { can } = useAuth()
  const { data: supplier, isPending, error } = useSupplier(supplierId)
  const toggle = useUpdateSupplier()
  const dialogs = useFormDialog({ edit: useUpdateSupplier(), pay: usePaySupplier(), cancel: useCancelSupplierPayment() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, owed, isActive } = supplier
  const history = toHistory(supplier)
  const canPay = can('supplier:pay')

  const pay = (kind) => {
    const requestKey = newRequestKey()
    dialogs.open('pay', {
      title: kind === 'PAID' ? `Pay ${supplier.name}` : `Credit from ${supplier.name}`,
      text: kind === 'PAID' ? (owed > 0 ? `${formatMoney(owed)} is owed.` : 'Nothing is owed: this would be in advance.') : 'For goods sent back, or an invoice that was too high.',
      fields: kind === 'PAID' ? PAY_SUPPLIER_FIELDS : CREDIT_FIELDS,
      initialValues: { amount: kind === 'PAID' && owed > 0 ? owed : '', method: 'BANK_TRANSFER', paidOn: hospitalDay() },
      toPayload: (values) => ({ id, kind, requestKey, ...values }),
      submitLabel: kind === 'PAID' ? 'Save payment' : 'Save credit',
    })
  }

  return (
    <>
      <RecordHeader
        name={supplier.name}
        status={!isActive && <StatusChip status="false" meta={SETUP_STATUS} />}
        facts={[['Contact', supplier.contact], ['Phone', supplier.phone], ['Email', supplier.email], ['Address', supplier.address], ['PAN or VAT', supplier.panVat]]}
        action={
          can('purchase:manage') && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button color="inherit" loading={toggle.isPending} onClick={() => toggle.mutate({ id, isActive: !isActive })}>
                {isActive ? 'Turn off' : 'Turn on'}
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => dialogs.open('edit', { title: `Edit ${supplier.name}`, fields: SUPPLIER_FIELDS, initialValues: supplier, toPayload: (values) => ({ id, ...values }), submitLabel: 'Save changes' })}
              >
                Edit
              </Button>
            </Box>
          )
        }
      />
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }}>{toggle.error.message}</Alert>}
      <Columns
        sideFirst
        side={
          <Panel title={owed < 0 ? 'Paid in advance' : 'We owe'}>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, mb: canPay ? 2 : 0 }}>{formatMoney(Math.abs(owed))}</Typography>
            {canPay && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Button variant="contained" onClick={() => pay('PAID')}>Pay</Button>
                <Button variant="outlined" color="inherit" onClick={() => pay('CREDIT')}>Add credit</Button>
              </Box>
            )}
            {!canPay && <Typography variant="body2" color="textSecondary">An admin or accountant pays suppliers.</Typography>}
          </Panel>
        }
      >
        <Panel title="Deliveries and payments">
          {history.length === 0 && <Typography color="textSecondary">Nothing yet.</Typography>}
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {history.map((row) => (
              <Entry
                key={row.key}
                row={row}
                onCancel={canPay && ((payment) => dialogs.open('cancel', { title: 'Entered by mistake?', fields: CANCEL_PAYMENT_FIELDS, toPayload: (values) => ({ id, paymentId: payment.id, ...values }), submitLabel: 'Cancel it' }))}
              />
            ))}
          </Box>
        </Panel>
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default SupplierPage
