import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import PartsField from './PartsField.jsx'
import { SlipRows } from '../common/PrintSlip.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { PACKAGE_FIELDS } from '../../constants/packages.js'
import { packageSums } from '../../helper/packages.js'
import { useSavePackage } from '../../hooks/usePackages.js'
import { formatMoney } from '../../utils/format.js'

/** Add a package, or edit one with everything in it. Saved in one go. */
function PackageDialog({ item, onClose, onSaved }) {
  const [values, setValues] = useState(() => ({ name: item?.name ?? '', price: String(item?.price ?? ''), note: item?.note ?? '' }))
  const [parts, setParts] = useState(() => item?.parts ?? [])
  const save = useSavePackage()
  const id = item?.id
  const { singly, saves } = packageSums(parts, values.price)
  const idsOf = (kind) => parts.filter((part) => part.kind === kind).map((part) => part.id)
  const ready = values.name.trim() && values.price !== '' && parts.length > 0 && parts.every(({ quantity }) => Number.isInteger(Number(quantity)) && Number(quantity) >= 1)
  const send = () =>
    save.mutate(
      {
        id,
        ...values,
        testIds: idsOf('LAB'),
        studyIds: idsOf('IMAGING'),
        services: parts.filter((part) => part.kind === 'SERVICE').map((part) => ({ serviceId: part.id, quantity: Number(part.quantity) })),
      },
      { onSuccess: onSaved },
    )

  return (
    <Dialog open onClose={save.isPending ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{item ? `Edit ${item.name}` : 'Add a package'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <FormFieldGrid fields={PACKAGE_FIELDS} values={values} onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))} disabled={save.isPending} />
        </Box>
        <PartsField parts={parts} onChange={setParts} />
        {parts.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <SlipRows
              rows={[
                ['All of it singly', formatMoney(singly)],
                values.price !== '' && ['The package', formatMoney(Number(values.price) || 0)],
                values.price !== '' && ['The patient saves', formatMoney(saves), true],
              ]}
            />
          </Box>
        )}
        {parts.length > 0 && values.price !== '' && Number(values.price) > singly && (
          <Alert severity="warning" sx={{ mt: 2 }}>Singly it costs less than the package. Patients then pay {formatMoney(singly)}.</Alert>
        )}
        {save.isError && <Alert severity="error" sx={{ mt: 2 }}>{save.error.message}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={save.isPending}>Cancel</Button>
        <Button variant="contained" onClick={send} disabled={!ready} loading={save.isPending}>Save package</Button>
      </DialogActions>
    </Dialog>
  )
}

export default PackageDialog
