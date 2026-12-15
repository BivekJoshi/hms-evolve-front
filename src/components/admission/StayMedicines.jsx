import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AllergyAlert from '../visit/AllergyAlert.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { REASON_FIELD } from '../../constants/billing.js'
import { BACK_TO_STOCK_FIELD } from '../../constants/pharmacy.js'
import { wardSalePath } from '../../constants/routes.js'
import { useReturnFromStay } from '../../hooks/useAdmissions.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** For the pharmacist: what was given out to this patient, and taking it back. One hand-over comes back as a whole. */
function StayMedicines({ admission }) {
  const { id, charges, care, status, readyAt } = admission
  const takeBack = useReturnFromStay()
  const [returning, setReturning] = useState(null) // a dispense's id
  const groups = [...Map.groupBy(charges, (charge) => charge.dispenseId)]

  return (
    <>
      <AllergyAlert allergies={care.allergies} checked={care.allergiesChecked} />
      <Panel
        title="Medicines given out"
        action={
          status === 'ADMITTED' && (
            <Button size="small" variant="outlined" component={RouterLink} to={wardSalePath(id)}>
              Give without prescription
            </Button>
          )
        }
      >
        {groups.length === 0 && <Typography color="text.secondary">None yet. Prescriptions from the ward are in the pharmacy queue.</Typography>}
        {groups.map(([dispenseId, lines]) => {
          const [first] = lines
          return (
            <Box key={dispenseId} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
              <Box sx={{ flex: 1 }}>
                {lines.map((line) => (
                  <Typography key={line.id} sx={{ fontWeight: 600, textDecoration: line.cancelledAt ? 'line-through' : 'none' }}>
                    {line.description} × {line.quantity}
                  </Typography>
                ))}
                <Typography variant="body2" color="text.secondary">
                  {first.createdBy}, {formatDay(first.createdAt)}, {formatTime(first.createdAt)}
                  {first.cancelledAt && `. Taken back: ${first.cancelReason}`}
                </Typography>
              </Box>
              {!first.cancelledAt && (
                <Button
                  size="small"
                  color="error"
                  aria-label={`Take back ${lines.map((line) => line.description).join(', ')}`}
                  onClick={() => {
                    takeBack.reset()
                    setReturning(dispenseId)
                  }}
                >
                  Take back
                </Button>
              )}
            </Box>
          )
        })}
        {readyAt && <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>The patient is about to go home. Take unused medicines back before the final bill.</Typography>}
      </Panel>
      {returning && (
        <FormDialog
          title="Take these medicines back?"
          text="Everything handed over together comes back and leaves the account. A prescription it was for can be filled again."
          fields={[BACK_TO_STOCK_FIELD, REASON_FIELD]}
          mutation={takeBack}
          toPayload={(values) => ({ id, dispenseId: returning, ...values, backToStock: values.backToStock === 'true' })}
          submitLabel="Take back"
          onClose={() => setReturning(null)}
          onSaved={() => setReturning(null)}
        />
      )}
    </>
  )
}

export default StayMedicines
