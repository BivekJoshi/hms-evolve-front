import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import PayFields from '../billing/PayFields.jsx'
import PatientPicker from '../booking/PatientPicker.jsx'
import Refusal from '../booking/Refusal.jsx'
import PageLoader from '../common/PageLoader.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { calculateBill, newRequestKey } from '../../helper/billMath.js'
import { packageLines, packageSums } from '../../helper/packages.js'
import { NEW_PAYMENT, toPayment } from '../../helper/payment.js'
import { useBillingOptions } from '../../hooks/useBilling.js'
import { usePackages, useSellPackage } from '../../hooks/usePackages.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** Everything in the package at its list price, as it will stand on the bill. */
function Parts({ parts }) {
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {parts.map((part) => (
        <Box component="li" key={`${part.kind}-${part.id}`} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75, borderBottom: `1px solid ${tokens.line}` }}>
          <Typography sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{part.name}{part.quantity > 1 && ` × ${part.quantity}`}</Typography>
          <Typography sx={{ whiteSpace: 'nowrap' }}>{formatMoney(part.price * part.quantity)}</Typography>
        </Box>
      ))}
    </Box>
  )
}

/** Sell a check-up package: the bill is paid, and the laboratory and radiology have their orders. Without `patient` it asks for one. */
function SellPackageDialog({ patient: known, onClose, onSaved }) {
  // One key for as long as the form is open: pressing Pay again after a dropped connection is still the same payment.
  const [requestKey] = useState(newRequestKey)
  const [chosen, setChosen] = useState(null)
  const [packageId, setPackageId] = useState('')
  const [paidBy, setPaidBy] = useState(NEW_PAYMENT)
  const patient = known ?? chosen
  const packages = usePackages()
  const options = useBillingOptions(patient?.id)
  const sell = useSellPackage()

  const offered = packages.data?.filter((item) => item.isActive) ?? []
  const item = offered.find(({ id }) => String(id) === packageId)
  const deposit = options.isPlaceholderData ? null : options.data?.deposit
  const parts = item?.parts ?? []
  const sums = calculateBill(packageLines(parts), options.data?.taxRules ?? [], packageSums(parts, item?.price).saves)
  const ready = Boolean(patient && item?.canSell && options.data && !options.isPlaceholderData)
  const error = packages.error ?? options.error

  const choose = (setter) => (value) => {
    sell.reset() // "Sell it anyway" was only about this patient and this package
    setter(value)
  }

  const pay = (anyway) => {
    if (!patient || !item) return
    sell.mutate(
      { patientId: patient.id, packageId: item.id, seenAt: item.updatedAt, payment: { requestKey, ...toPayment(paidBy, deposit, sums) }, ...(anyway && { anyway }) },
      { onSuccess: onSaved },
    )
  }

  return (
    <Dialog open onClose={sell.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{known ? `Check-up package for ${known.name}` : 'Sell a check-up package'}</DialogTitle>
      <DialogContent>
        {(packages.isPending || options.isPending) && <PageLoader />}
        {error && <Alert severity="error">{error.message}</Alert>}
        {packages.data && options.data && (
          <Box sx={{ pt: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
            {!known && <PatientPicker value={chosen} onChange={choose(setChosen)} />}
            {offered.length === 0 ? (
              <Alert severity="info">There are no packages yet. An admin adds them under Check-up packages.</Alert>
            ) : (
              <TextField select label="Package" value={item ? packageId : ''} onChange={(event) => choose(setPackageId)(event.target.value)}>
                {offered.map(({ id, name, price, canSell }) => (
                  <MenuItem key={id} value={String(id)} disabled={!canSell} sx={{ whiteSpace: 'normal' }}>{name} · {canSell ? formatMoney(price) : "can't be sold now"}</MenuItem>
                ))}
              </TextField>
            )}
            {item && !item.canSell && <Alert severity="warning">{item.notInUse.join(', ')}: no longer in use. An admin has to change the package first.</Alert>}
            {item && (
              <>
                {item.note && <Alert severity="info">{item.note}</Alert>}
                <Parts parts={parts} />
                <PayFields sums={sums} deposit={deposit} value={paidBy} onChange={setPaidBy} />
              </>
            )}
            <Refusal mutation={sell} labels={ANYWAY.SELL_PACKAGE} onAnyway={pay} />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={sell.isPending}>Not now</Button>
        <Button variant="contained" onClick={() => pay()} disabled={!ready} loading={sell.isPending}>Take payment</Button>
      </DialogActions>
    </Dialog>
  )
}

export default SellPackageDialog
