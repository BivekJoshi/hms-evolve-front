import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined'
import PatientDialog from './PatientDialog.jsx'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { usePatients } from '../../hooks/usePatients.js'

const describe = (patient) => [patient.name, `No. ${patient.patientNo}`, patient.oldNumber && `Old no. ${patient.oldNumber}`, patient.phone, patient.diedAt && 'Died'].filter(Boolean).join(' · ')

/**
 * Find a registered patient by name, phone or number, or register a new one on the spot.
 * Somebody who has died can only be chosen with `canHaveDied`, such as for a bill.
 */
function PatientPicker({ value, onChange, canHaveDied = false, autoFocus = false }) {
  const [text, setText] = useState('')
  const [registering, setRegistering] = useState(false)
  const typed = useDebouncedValue(text.trim())
  // Once chosen, the box holds the patient's own description: nothing to search for until someone types over it.
  const search = value && typed === describe(value) ? '' : typed
  const searching = search !== ''
  const { data, isFetching } = usePatients({ search, pageSize: 10 }, { enabled: searching })

  return (
    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
      <Autocomplete
        sx={{ flex: '1 1 320px' }}
        value={value}
        onChange={(event, patient) => onChange(patient)}
        inputValue={text}
        onInputChange={(event, next) => setText(next)}
        options={searching ? (data?.rows ?? []) : []}
        filterOptions={(options) => options}
        getOptionLabel={describe}
        getOptionKey={(patient) => patient.id}
        getOptionDisabled={(patient) => !canHaveDied && Boolean(patient.diedAt)}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        loading={searching && isFetching}
        noOptionsText={searching ? 'No patient found. Try the phone number, or only one part of the name.' : 'Type a name, phone or patient number'}
        renderInput={(params) => <TextField {...params} autoFocus={autoFocus} label="Find a patient" placeholder="Name, phone or patient number" />}
      />
      <Button variant="outlined" color="inherit" startIcon={<PersonAddAltOutlined />} onClick={() => setRegistering(true)}>
        New patient
      </Button>
      {registering && (
        <PatientDialog
          onClose={() => setRegistering(false)}
          onSaved={({ patient }) => {
            setRegistering(false)
            onChange(patient)
          }}
        />
      )}
    </Box>
  )
}

export default PatientPicker
