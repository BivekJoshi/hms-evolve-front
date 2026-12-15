import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import MedicinePicker from './MedicinePicker.jsx'
import InsuranceDiscount from '../billing/InsuranceDiscount.jsx'
import PayFields from '../billing/PayFields.jsx'
import Totals from '../billing/Totals.jsx'
import Panel from '../common/Panel.jsx'
import { listMedicines } from '../../api/pharmacy.js'
import { describeBed } from '../../constants/admission.js'
import { fullName } from '../../constants/pharmacy.js'
import { admissionPath, billPath } from '../../constants/routes.js'
import { describeDose } from '../../constants/visit.js'
import { calculateBill, newRequestKey } from '../../helper/billMath.js'
import { insuranceDiscount, NEW_PAYMENT, toPayment } from '../../helper/payment.js'
import { useDispense } from '../../hooks/usePharmacy.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const isCount = (value) => Number.isInteger(Number(value)) && Number(value) >= 1

/** What to fill in to begin with: the rest of what is prescribed, as far as there is stock. */
function startingRow(line) {
  const sellable = line.medicine && line.medicine.isActive && line.medicine.saleRule !== 'CONTROLLED' ? line.medicine : null
  return {
    prescribedId: line.id,
    medicine: sellable,
    needed: '',
    quantity: sellable && line.remaining ? String(Math.min(line.remaining, sellable.available) || '') : '',
  }
}

/** One medicine's number to give, with what is in stock and the price. */
function QuantityFields({ row, limit, askNeeded, onChange }) {
  const { medicine, quantity } = row
  const tooMany = isCount(quantity) && Number(quantity) > Math.min(medicine.available, limit ?? Infinity)
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', flexWrap: 'wrap', mt: 1.5 }}>
      {askNeeded && (
        <TextField
          type="number"
          size="small"
          label="Needed in all"
          value={row.needed}
          onChange={(event) => onChange({ needed: event.target.value })}
          helperText="For the whole course"
          slotProps={{ htmlInput: { min: 1 } }}
          sx={{ width: 140 }}
        />
      )}
      <TextField
        type="number"
        size="small"
        label="Give now"
        value={quantity}
        onChange={(event) => onChange({ quantity: event.target.value })}
        error={tooMany}
        helperText={tooMany ? (medicine.available < Number(quantity) ? `Only ${medicine.available} left` : `Only ${limit} prescribed`) : `${medicine.available} in stock`}
        slotProps={{ htmlInput: { min: 1, 'aria-label': `Give now, ${fullName(medicine)}` } }}
        sx={{ width: 140 }}
      />
      <Typography sx={{ pt: 1 }}>
        × {formatMoney(medicine.price)}
        {isCount(quantity) && <strong> = {formatMoney(medicine.price * Number(quantity))}</strong>}
      </Typography>
    </Box>
  )
}

/**
 * The counter: choose what to give, take the money, and both happen together.
 * With a `prescription` its lines come first; more can be added for anyone to buy.
 * `buyer` is sent along for a sale without one, and `children` asks for it.
 * `deposit` is what the patient has paid in advance, `insurances` the discounts
 * their insurance gives. With `stay`, an admitted
 * patient's, nothing has to be paid now: it can go on that bill.
 */
function DispenseForm({ prescription = null, taxRules, buyer = {}, deposit = null, insurances = [], stay = null, children }) {
  const navigate = useNavigate()
  const give = useDispense()
  const [requestKey] = useState(newRequestKey)
  const [rows, setRows] = useState(() => (prescription?.lines ?? []).map(startingRow))
  const [extras, setExtras] = useState([]) // [{ medicine, quantity }]
  const [asked, setAsked] = useState(false)
  const [allergyReason, setAllergyReason] = useState('')
  const [payment, setPayment] = useState(NEW_PAYMENT)
  const [onStay, setOnStay] = useState(Boolean(stay))

  const editRow = (index, change) => setRows((current) => current.map((row, i) => (i === index ? { ...row, ...change } : row)))
  const editExtra = (id, change) => setExtras((current) => current.map((row) => (row.medicine.id === id ? { ...row, ...change } : row)))

  const lineOf = (row) => prescription.lines.find((line) => line.id === row.prescribedId)
  const chosen = [...rows, ...extras].filter((row) => row.medicine && row.quantity !== '')
  const lines = chosen.map(({ medicine, quantity }) => ({
    kind: 'MEDICINE',
    quantity: isCount(quantity) ? Number(quantity) : 0,
    unitPrice: medicine.price,
    taxIncluded: medicine.pricePrinted,
  }))
  // On a stay the discount is for the final bill.
  const sums = calculateBill(lines, taxRules, onStay ? 0 : insuranceDiscount(payment, insurances, lines))
  const fits = chosen.every((row) => {
    const limit = row.prescribedId ? (lineOf(row).remaining ?? Infinity) : Infinity
    return isCount(row.quantity) && Number(row.quantity) <= Math.min(row.medicine.available, limit) && (!row.needed || Number(row.needed) >= Number(row.quantity))
  })
  const matchesAllergy = give.error?.code === 'ALLERGY_MATCH'
  const ready = chosen.length > 0 && fits && asked && (!matchesAllergy || allergyReason.trim() !== '')

  /** A refusal can mean another counter sold some, or a price changed: show the numbers as they are now. */
  const refreshMedicines = async () => {
    const ids = chosen.map((row) => row.medicine.id).join(',')
    const fresh = await listMedicines({ ids, pageSize: 100 }).catch(() => null)
    if (!fresh) return
    const byId = new Map(fresh.rows.map((medicine) => [medicine.id, medicine]))
    const update = (row) => (row.medicine && byId.has(row.medicine.id) ? { ...row, medicine: byId.get(row.medicine.id) } : row)
    setRows((current) => current.map(update))
    setExtras((current) => current.map(update))
  }

  const handleGive = () => {
    give.mutate(
      {
        ...buyer,
        consultationId: prescription?.id,
        lines: chosen.map(({ medicine, quantity, prescribedId, needed }) => ({
          medicineId: medicine.id,
          quantity: Number(quantity),
          ...(prescribedId && { prescribedId }),
          ...(needed && { needed: Number(needed) }),
        })),
        allergiesAsked: asked,
        allergyReason: allergyReason.trim(),
        ...(onStay ? { onStay: true, requestKey } : { payment: { ...toPayment(payment, deposit, sums), requestKey } }),
      },
      {
        onSuccess: ({ bill }) => navigate(bill ? billPath(bill.id) : admissionPath(stay.id), { replace: true }),
        onError: (error) => {
          if (error.status === 409 && error.code !== 'ALLERGY_MATCH') refreshMedicines()
        },
      },
    )
  }

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      {prescription && (
        <Panel title="Prescribed medicines">
          {rows.map((row, index) => {
            const line = lineOf(row)
            const isDone = line.remaining === 0
            const controlled = line.medicine?.saleRule === 'CONTROLLED'
            return (
              <Box key={line.id} sx={{ py: 2, borderTop: `1px solid ${tokens.line}` }}>
                <Typography sx={{ fontWeight: 700 }}>{index + 1}. {line.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {[describeDose(line), line.instructions, !line.quantity && line.needed && `${line.needed} in all`, line.given > 0 && `${line.given} already given`]
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
                {isDone && <Typography sx={{ mt: 1, color: 'primary.main', fontWeight: 600 }}>All given</Typography>}
                {controlled && (
                  <Alert severity="warning" sx={{ mt: 1 }}>This is a controlled medicine. It can't be given out here; use the legal register.</Alert>
                )}
                {!isDone && !controlled && (
                  <Box sx={{ mt: 1.5 }}>
                    <MedicinePicker
                      value={row.medicine}
                      onChange={(medicine) => editRow(index, { medicine, quantity: '' })}
                      label={`Medicine for "${line.name}"`}
                      initialText={line.name}
                      hasPrescription
                    />
                    {row.medicine && (
                      <QuantityFields row={row} limit={line.remaining} askNeeded={line.needed === null} onChange={(change) => editRow(index, change)} />
                    )}
                  </Box>
                )}
              </Box>
            )
          })}
        </Panel>
      )}

      <Panel title={prescription ? 'Anything else' : 'Medicines'}>
        {extras.map((row) => (
          <Box key={row.medicine.id} sx={{ pb: 2, mb: 2, borderBottom: `1px solid ${tokens.line}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography sx={{ fontWeight: 700 }}>{fullName(row.medicine)}</Typography>
              <IconButton
                size="small"
                aria-label={`Remove ${fullName(row.medicine)}`}
                onClick={() => setExtras((current) => current.filter((item) => item !== row))}
              >
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Box>
            <QuantityFields row={row} onChange={(change) => editExtra(row.medicine.id, change)} />
          </Box>
        ))}
        <MedicinePicker
          key={extras.length} // starts empty again after each choice
          value={null}
          onChange={(medicine) => {
            if (medicine && !extras.some((row) => row.medicine.id === medicine.id)) setExtras((current) => [...current, { medicine, quantity: '1' }])
          }}
          label="Add a medicine anyone may buy"
        />
      </Panel>

      <Panel title="Payment">
        <Box sx={{ display: 'grid', gap: 2 }}>
          {children}
          <FormControlLabel
            control={<Checkbox checked={asked} onChange={(event) => setAsked(event.target.checked)} />}
            label="I asked about allergies"
          />
          {stay && (
            <RadioGroup value={String(onStay)} onChange={(event) => setOnStay(event.target.value === 'true')} aria-label="When it is paid">
              <FormControlLabel value="true" control={<Radio />} label={`On the bill of the hospital stay (${describeBed(stay)})`} />
              <FormControlLabel value="false" control={<Radio />} label="Pay now" />
            </RadioGroup>
          )}
          {!onStay && <InsuranceDiscount insurances={insurances} value={payment} onChange={setPayment} />}
          {onStay ? <Totals sums={sums} /> : <PayFields sums={sums} deposit={deposit} value={payment} onChange={setPayment} />}
          {give.isError && <Alert severity="error">{give.error.message}</Alert>}
          {matchesAllergy && (
            <TextField
              label="Why it is safe to give"
              value={allergyReason}
              onChange={(event) => setAllergyReason(event.target.value)}
              helperText="Kept on record with your name"
              required
              slotProps={{ htmlInput: { maxLength: 255 } }}
            />
          )}
          <Button variant="contained" size="large" onClick={handleGive} disabled={!ready} loading={give.isPending}>
            {onStay ? 'Give out, pay at the end of the stay' : 'Take payment and give out'}
          </Button>
        </Box>
      </Panel>
    </Box>
  )
}

export default DispenseForm
