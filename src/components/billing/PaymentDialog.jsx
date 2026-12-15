import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import PatientPicker from '../booking/PatientPicker.jsx'
import PageLoader from '../common/PageLoader.jsx'
import { SlipRows } from '../common/PrintSlip.jsx'
import { PAYMENT_METHODS } from '../../constants/billing.js'
import { calculateBill, newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBillingOptions } from '../../hooks/useBilling.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/**
 * Take a payment. `consultation` is `{ doctorName, fee }` when a fee is due.
 * Without `patientName` the form asks for a patient. `mutation` sends it, and
 * `toRequest(payment, patient)` shapes what it sends. `submitLabel` says what
 * else happens, such as a check-in.
 */
function PaymentDialog({ patientName, consultation, mutation, toRequest, submitLabel, onClose, onSaved }) {
  const { can } = useAuth()
  const options = useBillingOptions()
  // One key for as long as the form is open: pressing Pay again after a dropped
  // connection is still the same payment.
  const [requestKey] = useState(newRequestKey)
  const [patient, setPatient] = useState(null)
  const [items, setItems] = useState([]) // [{ serviceId, quantity }]
  const [discount, setDiscount] = useState('')
  const [discountReason, setDiscountReason] = useState('')
  const [method, setMethod] = useState('CASH')
  const [reference, setReference] = useState('')

  const services = options.data?.services ?? []
  const chosen = items
    .map((item) => ({ ...item, service: services.find((service) => service.id === item.serviceId) }))
    .filter((item) => item.service)
  const lines = [
    ...(consultation ? [{ kind: 'CONSULTATION', quantity: 1, unitPrice: consultation.fee }] : []),
    ...chosen.map(({ service, quantity }) => ({ kind: 'SERVICE', quantity: Number(quantity) || 0, unitPrice: service.price })),
  ]
  const discountValue = Number(discount) || 0
  const sums = calculateBill(lines, options.data?.taxRules ?? [], discountValue)

  const quantitiesOk = chosen.every(({ quantity }) => Number.isInteger(Number(quantity)) && Number(quantity) >= 1)
  const discountOk = discountValue >= 0 && discountValue <= sums.subtotal && (discountValue === 0 || discountReason.trim() !== '')
  const ready = Boolean(options.data && lines.length && quantitiesOk && discountOk && (patientName || patient))

  const addService = (service) => {
    if (!service) return
    setItems((current) =>
      current.some((item) => item.serviceId === service.id)
        ? current.map((item) => (item.serviceId === service.id ? { ...item, quantity: Number(item.quantity) + 1 } : item))
        : [...current, { serviceId: service.id, quantity: 1 }],
    )
  }
  const setQuantity = (serviceId, quantity) =>
    setItems((current) => current.map((item) => (item.serviceId === serviceId ? { ...item, quantity } : item)))
  const removeService = (serviceId) => setItems((current) => current.filter((item) => item.serviceId !== serviceId))

  const handlePay = () => {
    const payment = {
      requestKey,
      method,
      reference: reference.trim(),
      services: chosen.map(({ serviceId, quantity }) => ({ serviceId, quantity: Number(quantity) })),
      ...(discountValue > 0 && { discount: discountValue, discountReason: discountReason.trim() }),
      expectedTotal: sums.total,
    }
    mutation.mutate(toRequest(payment, patient), { onSuccess: onSaved })
  }

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{patientName ? `Payment from ${patientName}` : 'New bill'}</DialogTitle>
      <DialogContent>
        {options.isPending && <PageLoader />}
        {options.error && <Alert severity="error">{options.error.message}</Alert>}
        {options.data && (
          <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
            {!patientName && <PatientPicker value={patient} onChange={setPatient} />}

            <Box>
              {consultation && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: `1px solid ${tokens.line}` }}>
                  <Typography>Consultation: {consultation.doctorName}</Typography>
                  <Typography sx={{ fontWeight: 600 }}>{formatMoney(consultation.fee)}</Typography>
                </Box>
              )}
              {chosen.map(({ service, quantity }) => (
                <Box key={service.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, borderBottom: `1px solid ${tokens.line}` }}>
                  <Typography sx={{ flex: 1 }}>{service.name}</Typography>
                  <TextField
                    type="number"
                    size="small"
                    value={quantity}
                    onChange={(event) => setQuantity(service.id, event.target.value)}
                    slotProps={{ htmlInput: { min: 1, 'aria-label': `Quantity of ${service.name}` } }}
                    sx={{ width: 84 }}
                  />
                  <Typography sx={{ fontWeight: 600, minWidth: 92, textAlign: 'right' }}>{formatMoney(service.price * (Number(quantity) || 0))}</Typography>
                  <IconButton size="small" onClick={() => removeService(service.id)} aria-label={`Remove ${service.name}`}>
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>

            {services.length > 0 && (
              <Autocomplete
                value={null}
                blurOnSelect
                clearOnBlur
                options={services}
                getOptionLabel={(service) => `${service.name} · ${formatMoney(service.price)}`}
                getOptionKey={(service) => service.id}
                onChange={(event, service) => addService(service)}
                renderInput={(params) => <TextField {...params} label="Add a service" />}
              />
            )}
            {services.length === 0 && !consultation && (
              <Alert severity="info">The price list is empty. An admin adds services under Prices and tax.</Alert>
            )}

            {can('bill:discount') && (
              <Box sx={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 1.5 }}>
                <TextField type="number" label="Discount" value={discount} onChange={(event) => setDiscount(event.target.value)} error={discountValue < 0 || discountValue > sums.subtotal} slotProps={{ htmlInput: { min: 0, step: 0.01 } }} />
                <TextField label="Reason for the discount" value={discountReason} onChange={(event) => setDiscountReason(event.target.value)} disabled={discountValue <= 0} required={discountValue > 0} />
              </Box>
            )}

            <SlipRows
              rows={[
                (sums.taxes.length > 0 || sums.discount > 0) && ['Subtotal', formatMoney(sums.subtotal)],
                sums.discount > 0 && ['Discount', `− ${formatMoney(sums.discount)}`],
                ...sums.taxes.map((tax) => [`${tax.name} ${tax.ratePercent}%`, formatMoney(tax.amount)]),
                ['Total to pay', formatMoney(sums.total), true],
              ]}
            />

            <ToggleButtonGroup exclusive fullWidth value={method} onChange={(event, next) => next && setMethod(next)} aria-label="Paid by">
              {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                <ToggleButton key={value} value={value} sx={{ textTransform: 'none' }}>
                  {label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            {method !== 'CASH' && (
              <TextField label="Slip or transaction number" value={reference} onChange={(event) => setReference(event.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} />
            )}
            {mutation.isError && <Alert severity="error">{mutation.error.message}</Alert>}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>
          Not now
        </Button>
        <Button variant="contained" onClick={handlePay} disabled={!ready} loading={mutation.isPending}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PaymentDialog
