import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useDoctors } from '../../hooks/useDoctors.js'

/** `value` is a doctor's id or ''. `emptyLabel` adds a choice for no doctor in particular. */
function DoctorSelect({ value, onChange, label = 'Doctor', emptyLabel, ...props }) {
  const { data: doctors = [], isPending, error } = useDoctors()
  const known = value === '' || doctors.some((doctor) => doctor.id === value)

  return (
    <TextField
      select
      label={label}
      value={known ? value : ''}
      onChange={(event) => onChange(event.target.value)}
      disabled={isPending}
      error={Boolean(error)}
      helperText={error?.message ?? (!isPending && doctors.length === 0 ? 'No doctors yet. An admin adds them under Staff.' : undefined)}
      slotProps={{ select: { displayEmpty: Boolean(emptyLabel) }, inputLabel: emptyLabel ? { shrink: true } : undefined }}
      {...props}
    >
      {emptyLabel && <MenuItem value="">{emptyLabel}</MenuItem>}
      {doctors.map((doctor) => (
        <MenuItem key={doctor.id} value={doctor.id}>
          {[doctor.name, doctor.specialty ?? doctor.department?.name].filter(Boolean).join(' · ')}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default DoctorSelect
