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
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import PatientPicker from '../booking/PatientPicker.jsx'
import Refusal from '../booking/Refusal.jsx'
import FullFee from './FullFee.jsx'
import InsuranceDiscount from './InsuranceDiscount.jsx'
import PayFields from './PayFields.jsx'
import WorkDoctorField from './WorkDoctorField.jsx'
import PageLoader from '../common/PageLoader.jsx'
import { calculateBill, newRequestKey } from '../../helper/billMath.js'
import { insuranceDiscount, NEW_PAYMENT, toPayment } from '../../helper/payment.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBillingOptions } from '../../hooks/useBilling.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/**
 * Take a payment. `consultation` is `{ doctorName, consultationFee, followUp }` when a fee is due
 * (of a free follow-up it is the full fee that is charged), and `lines` anything else that must be on the bill (`{ kind, description, quantity, unitPrice }`).
 * Without `patientId` the form asks for a patient. `mutation` sends it, and
 * `toRequest(payment, patient)` shapes what it sends. `submitLabel` says what
 * else happens, such as a check-in, and `anyway` how to go on from a refusal of that.
 */
function PaymentDialog({ patientId, patientName, consultation, lines: fixedLines = [], mutation, toRequest, submitLabel, anyway: labels, onClose, onSaved }) {
  const { can } = useAuth()
  // One key for as long as the form is open: pressing Pay again after a dropped
  // connection is still the same payment.
  const [requestKey] = useState(newRequestKey)
  const [patient, setPatient] = useState(null)
  const options = useBillingOptions(patientId ?? patient?.id)
  const own = options.isPlaceholderData ? null : options.data // the last patient's is not this one's
  const deposit = own?.deposit
  const insurances = own?.insurances
  const [items, setItems] = useState([]) // [{ key, serviceId, quantity, carriedOutById }]
  const [discount, setDiscount] = useState('')
  const [discountReason, setDiscountReason] = useState('')
  const [isNew, setIsNew] = useState(false) // a follow-up in days, but about something else
  const [paidBy, setPaidBy] = useState(NEW_PAYMENT)

  const services = options.data?.services ?? []
  const doctors = options.data?.doctors ?? []
  const chosen = items
    .map((item) => ({ ...item, service: services.find((service) => service.id === item.serviceId) }))
    .filter((item) => item.service)
  const followUp = consultation?.followUp
  const fullFee = Boolean(followUp?.fullFee) && (isNew || consultation.consultationFee === 0)
  const due = [
    ...(consultation
      ? [{
          kind: 'CONSULTATION',
          description: `${followUp && !fullFee ? 'Follow-up' : 'Consultation'}: ${consultation.doctorName}`,
          quantity: 1,
          unitPrice: fullFee ? followUp.fullFee : consultation.consultationFee,
        }]
      : []),
    ...fixedLines,
  ]
  const lines = [
    ...due,
    ...chosen.map(({ service, quantity }) => ({ kind: 'SERVICE', quantity: Number(quantity) || 0, unitPrice: service.price })),
  ]
  const isInsured = Boolean(insurances?.some((item) => item.id === paidBy.insuranceId))
  const discountValue = isInsured ? insuranceDiscount(paidBy, insurances, lines) : Number(discount) || 0
  const sums = calculateBill(lines, options.data?.taxRules ?? [], discountValue)

  const quantitiesOk = chosen.every(({ quantity }) => Number.isInteger(Number(quantity)) && Number(quantity) >= 1)
  const discountOk = discountValue >= 0 && discountValue <= sums.subtotal && (isInsured || discountValue === 0 || discountReason.trim() !== '')
  const ready = Boolean(options.data && !options.isPlaceholderData && lines.length && quantitiesOk && discountOk && (patientId || patient))

  const addService = (service) => {
    if (!service) return
    setItems((current) =>
      // Once more by nobody named yet is one more of it; another doctor's is a line of its own.
      current.some((item) => item.serviceId === service.id && !item.carriedOutById)
        ? current.map((item) => (item.serviceId === service.id && !item.carriedOutById ? { ...item, quantity: Number(item.quantity) + 1 } : item))
        : [...current, { key: Math.max(0, ...current.map((item) => item.key)) + 1, serviceId: service.id, quantity: 1, carriedOutById: null }],
    )
  }
  const change = (key, values) => setItems((current) => current.map((item) => (item.key === key ? { ...item, ...values } : item)))
  const removeService = (key) => setItems((current) => current.filter((item) => item.key !== key))

  const handlePay = (anyway) => {
    const payment = {
      requestKey,
      ...toPayment({ ...paidBy, insuranceId: isInsured ? paidBy.insuranceId : null }, deposit, sums),
      services: chosen.map(({ serviceId, quantity, carriedOutById }) => ({ serviceId, quantity: Number(quantity), carriedOutById })),
      ...(fullFee && { fullFee }),
      ...(!isInsured && discountValue > 0 && { discount: discountValue, discountReason: discountReason.trim() }),
    }
    mutation.mutate({ ...toRequest(payment, patient), ...(anyway && { anyway }) }, { onSuccess: onSaved })
  }

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{patientId ? `Payment from ${patientName}` : 'New bill'}</DialogTitle>
      <DialogContent>
        {options.isPending && <PageLoader />}
        {options.error && <Alert severity="error">{options.error.message}</Alert>}
        {options.data && (
          <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
            {!patientId && <PatientPicker value={patient} onChange={setPatient} canHaveDied />}

            {followUp?.fullFee && <FullFee visit={consultation} checked={fullFee} onChange={setIsNew} />}
            <Box>
              {due.map((line, index) => (
                <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: `1px solid ${tokens.line}` }}>
                  <Box>
                    <Typography>{line.description}</Typography>
                    {line.quantity > 1 && <Typography variant="body2" color="textSecondary">{line.quantity} × {formatMoney(line.unitPrice)}</Typography>}
                  </Box>
                  <Typography sx={{ fontWeight: 600 }}>{formatMoney(line.quantity * line.unitPrice)}</Typography>
                </Box>
              ))}
              {chosen.map(({ key, service, quantity, carriedOutById }) => (
                <Box key={key} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, py: 1, borderBottom: `1px solid ${tokens.line}` }}>
                  <Typography sx={{ flex: { xs: '1 1 100%', sm: 1 }, minWidth: 0, overflowWrap: 'anywhere' }}>{service.name}</Typography>
                  <TextField
                    type="number"
                    size="small"
                    value={quantity}
                    onChange={(event) => change(key, { quantity: event.target.value })}
                    slotProps={{ htmlInput: { min: 1, 'aria-label': `Quantity of ${service.name}` } }}
                    sx={{ width: 84 }}
                  />
                  <Typography sx={{ fontWeight: 600, minWidth: 92, textAlign: 'right' }}>{formatMoney(service.price * (Number(quantity) || 0))}</Typography>
                  <IconButton size="small" onClick={() => removeService(key)} aria-label={`Remove ${service.name}`}>
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                  {doctors.length > 0 && <WorkDoctorField size="small" doctors={doctors} value={carriedOutById} onChange={(doctorId) => change(key, { carriedOutById: doctorId })} label="Carried out by, if a doctor did it" sx={{ flexBasis: '100%' }} />}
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
            {services.length === 0 && due.length === 0 && (
              <Alert severity="info">The price list is empty. An admin adds services under Prices and tax.</Alert>
            )}

            <InsuranceDiscount insurances={insurances} value={paidBy} onChange={setPaidBy} />
            {can('bill:discount') && !isInsured && (
              <Box sx={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 1.5 }}>
                <TextField type="number" label="Discount" value={discount} onChange={(event) => setDiscount(event.target.value)} error={discountValue < 0 || discountValue > sums.subtotal} slotProps={{ htmlInput: { min: 0, step: 0.01 } }} />
                <TextField label="Reason for the discount" value={discountReason} onChange={(event) => setDiscountReason(event.target.value)} disabled={discountValue <= 0} required={discountValue > 0} />
              </Box>
            )}

            <PayFields sums={sums} deposit={deposit} value={paidBy} onChange={setPaidBy} />
            <Refusal mutation={mutation} labels={labels} onAnyway={handlePay} />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>
          Not now
        </Button>
        <Button variant="contained" onClick={() => handlePay()} disabled={!ready} loading={mutation.isPending}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PaymentDialog
