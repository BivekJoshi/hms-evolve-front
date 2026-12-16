import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { RESUSCITATION, WARNING_KINDS } from '../../constants/record.js'
import { patientPath } from '../../constants/routes.js'

/** Above a visit, a stay or an operation: what the patient's record says everyone has to know first. */
function RecordAlerts({ patient, alerts }) {
  const { warnings, resuscitation, problems = [] } = alerts
  const open = (
    <Button component={RouterLink} to={patientPath(patient.id)} color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }}>
      Patient record
    </Button>
  )
  const text = [
    ...warnings.map((warning) => [WARNING_KINDS[warning.kind], warning.detail]),
    ...(problems.length ? [['Known problems', problems.map((problem) => problem.name).join(', ')]] : []),
  ]

  return (
    <Box sx={{ display: 'grid', gap: 1.25, mb: 2.5 }}>
      {patient.diedAt && <Alert severity="info">This patient has died.</Alert>}
      {resuscitation && (
        <Alert severity="error" variant="filled">
          If the heart stops: {RESUSCITATION[resuscitation.choice].label.toLowerCase().replace('cpr', 'CPR')}. Decided by {resuscitation.decidedBy}.
        </Alert>
      )}
      <Alert severity={warnings.length ? 'warning' : 'info'} action={open}>
        {text.length === 0 && 'Allergies aside, there is nothing to watch out for on the patient’s record.'}
        {text.map(([label, detail], index) => (
          <Box component="span" key={`${label}-${detail}`} sx={{ display: 'block', mt: index ? 0.25 : 0 }}>
            <strong>{label}:</strong> {detail}
          </Box>
        ))}
      </Alert>
    </Box>
  )
}

export default RecordAlerts
