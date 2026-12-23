import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'

/** Which doctor carries a service out. Only for one that has a doctor, so it may stay empty. `value` is their id or null. */
function WorkDoctorField({ doctors, value, onChange, label = 'Carried out by', size, hint, sx }) {
  return (
    <Autocomplete
      size={size}
      options={doctors}
      value={doctors.find((doctor) => doctor.id === value) ?? null}
      onChange={(event, doctor) => onChange(doctor?.id ?? null)}
      getOptionLabel={(doctor) => doctor.name}
      getOptionKey={(doctor) => doctor.id}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      sx={sx}
      renderInput={(params) => <TextField {...params} label={label} helperText={hint} />}
    />
  )
}

export default WorkDoctorField
