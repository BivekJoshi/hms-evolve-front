import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { RESUSCITATION, WARNING_KINDS } from '../../constants/record.js'
import { patientPath } from '../../constants/routes.js'

const sayAllergy = ({ substance, reaction, isSevere }) => {
  const detail = [reaction, isSevere && 'life-threatening'].filter(Boolean).join(', ')
  return detail ? `${substance} (${detail})` : substance
}

/** What everybody has to know before they touch the patient, above every section. `health` is only there for nurses and doctors. */
function SafetyAlert({ patient, warnings, health }) {
  const [decision] = health?.resuscitations ?? []
  const isLimited = decision && decision.choice !== 'EVERYTHING'
  const isNotAsked = health && !health.allergiesChecked && health.allergies.length === 0
  const lines = [
    isLimited && ['If the heart stops', RESUSCITATION[decision.choice].label],
    health?.allergies.length > 0 && ['Allergic to', health.allergies.map(sayAllergy).join(', ')],
    ...warnings.map((warning) => [WARNING_KINDS[warning.kind], warning.detail]),
    isNotAsked && ['Allergies', 'nobody has asked yet'],
  ].filter(Boolean)
  if (!lines.length || patient.diedAt) return null

  return (
    <Alert
      severity={isLimited || health?.allergies.length ? 'error' : 'warning'}
      sx={{ mb: 2.5 }}
      action={health && <Button component={RouterLink} to={patientPath(patient.id, 'allergies')} color="inherit" size="small">Change</Button>}
    >
      {lines.map(([label, text]) => (
        <Box component="span" key={`${label}-${text}`} sx={{ display: 'block' }}>
          <strong>{label}:</strong> {text}
        </Box>
      ))}
    </Alert>
  )
}

export default SafetyAlert
