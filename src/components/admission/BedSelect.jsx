import ListSubheader from '@mui/material/ListSubheader'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { BED_LOOK, lookOf } from '../../constants/admission.js'
import { formatMoney } from '../../utils/format.js'

const isReady = (bed) => bed.cleaning === 'READY'

/** The free beds, by ward, those not clean yet last. `wards` is the useWards() query; `value` a bed's id or ''. `onChange(bedId, ward)`. */
function BedSelect({ wards, value, onChange }) {
  const open = (wards.data ?? [])
    .map((ward) => ({ ...ward, free: ward.isActive ? ward.beds.filter((bed) => bed.isActive && !bed.patient).sort((a, b) => isReady(b) - isReady(a)) : [] }))
    .filter((ward) => ward.free.length > 0)
  const isKnown = open.some((ward) => ward.free.some((bed) => bed.id === value))

  return (
    <TextField
      select
      fullWidth
      label="Bed"
      value={isKnown ? value : ''}
      onChange={(event) => onChange(event.target.value, open.find((ward) => ward.free.some((bed) => bed.id === event.target.value)))}
      disabled={wards.isPending || open.length === 0}
      error={Boolean(wards.error)}
      helperText={wards.error?.message ?? (!wards.isPending && open.length === 0 ? 'No bed is free.' : undefined)}
    >
      {open.flatMap((ward) => [
        <ListSubheader key={`ward-${ward.id}`}>{ward.name}, {formatMoney(ward.dailyPrice)} a day</ListSubheader>,
        ...ward.free.map((bed) => (
          <MenuItem key={bed.id} value={bed.id}>
            {ward.name}, bed {bed.name}{!isReady(bed) && ` (${BED_LOOK[lookOf(bed, ward)].label.toLowerCase()})`}
          </MenuItem>
        )),
      ])}
    </TextField>
  )
}

export default BedSelect
