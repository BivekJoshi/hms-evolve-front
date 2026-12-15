import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { ALLERGY_FIELDS } from '../../constants/visit.js'
import { useAddAllergy, useRemoveAllergy } from '../../hooks/useVisit.js'

/** Allergies stay with the patient from visit to visit. "None" has to be said, not assumed. */
function AllergiesPanel({ appointmentId, allergies, checked, canEdit }) {
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null) // the allergy being taken off the list
  const add = useAddAllergy()
  const none = useAddAllergy()
  const remove = useRemoveAllergy()
  const removingId = removing?.id

  return (
    <Panel
      title="Allergies"
      action={
        canEdit && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              add.reset()
              setAdding(true)
            }}
          >
            Add
          </Button>
        )
      }
    >
      {none.isError && <Alert severity="error" sx={{ mb: 1 }}>{none.error.message}</Alert>}
      {allergies.length === 0 && checked && <Typography>None, the patient was asked.</Typography>}
      {allergies.length === 0 && !checked && (
        <Box>
          <Typography color="text.secondary" sx={{ mb: canEdit ? 1 : 0 }}>Not asked yet.</Typography>
          {canEdit && (
            <Button size="small" variant="contained" onClick={() => none.mutate({ id: appointmentId, none: true })} loading={none.isPending}>
              Asked: no allergies
            </Button>
          )}
        </Box>
      )}
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {allergies.map((allergy) => (
          <Box component="li" key={allergy.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ flex: 1 }}>
              <Box component="span" sx={{ fontWeight: 700, color: 'error.main' }}>{allergy.substance}</Box>
              {allergy.reaction && ` · ${allergy.reaction}`}
            </Typography>
            {canEdit && (
              <IconButton
                size="small"
                aria-label={`Remove allergy to ${allergy.substance}`}
                onClick={() => {
                  remove.reset()
                  setRemoving(allergy)
                }}
              >
                <DeleteOutlined fontSize="small" />
              </IconButton>
            )}
          </Box>
        ))}
      </Box>
      {removing && (
        <FormDialog
          title={`Remove the allergy to ${removing.substance}?`}
          text="Only if it was recorded by mistake. Nobody will be warned about it any more."
          fields={[]}
          mutation={remove}
          toPayload={() => ({ id: appointmentId, allergyId: removingId })}
          submitLabel="Remove allergy"
          onClose={() => setRemoving(null)}
          onSaved={() => setRemoving(null)}
        />
      )}
      {adding && (
        <FormDialog
          title="Add an allergy"
          fields={ALLERGY_FIELDS}
          mutation={add}
          toPayload={(values) => ({ id: appointmentId, ...values })}
          submitLabel="Add allergy"
          onClose={() => setAdding(false)}
          onSaved={() => setAdding(false)}
        />
      )}
    </Panel>
  )
}

export default AllergiesPanel
