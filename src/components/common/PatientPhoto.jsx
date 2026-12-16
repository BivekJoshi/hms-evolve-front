import { useState } from 'react'
import Box from '@mui/material/Box'
import { photoUrl } from '../../api/records.js'
import { useAuth } from '../../hooks/useAuth.js'
import { tokens } from '../../theme/tokens.js'

/** The patient's face, for those who may open the record. Nothing when there is no photo. */
function PatientPhoto({ patient, size = 64 }) {
  const { can } = useAuth()
  const [missing, setMissing] = useState(null) // a photo that can't be shown, by its day
  const { name, photoAt } = patient
  if (!photoAt || missing === photoAt || !can('record:view')) return null
  return (
    <Box
      component="img"
      // Asks as our own page: the API refuses to be shown on others.
      crossOrigin="use-credentials"
      src={photoUrl(patient)}
      alt={`Photo of ${name}`}
      onError={() => setMissing(photoAt)}
      sx={{ display: 'block', width: size, height: size, flexShrink: 0, objectFit: 'cover', borderRadius: '8px', border: `1px solid ${tokens.line}`, bgcolor: tokens.lineSoft }}
    />
  )
}

export default PatientPhoto
