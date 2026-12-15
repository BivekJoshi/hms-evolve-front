import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { cardUrl } from '../../api/insurance.js'
import { CLAIMED_BY, INSURANCE_STATE, INSURER_KINDS } from '../../constants/insurance.js'
import { useUploadCard } from '../../hooks/useInsurance.js'
import { formatDay } from '../../utils/hospitalTime.js'

function Fact({ label, children }) {
  return (
    <Box>
      <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="dd" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{children}</Typography>
    </Box>
  )
}

/** One insurer's cover for this patient, with the photo of the card. */
function InsuranceCard({ patientId, insurance, onEdit, onRemove }) {
  const upload = useUploadCard()
  const { id, insurer, memberNo, validFrom, validUntil, patientPercent, ownPercent, hasCard, state } = insurance

  const choosePhoto = (event) => {
    const [file] = event.target.files
    event.target.value = '' // so the same file can be chosen again
    if (file) upload.mutate({ patientId, id, file })
  }

  return (
    <Panel title={insurer.name} action={<StatusChip status={state} meta={INSURANCE_STATE} />}>
      <Typography color="text.secondary" sx={{ mb: 2 }}>{INSURER_KINDS[insurer.kind]}</Typography>
      <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Fact label="Member number">{memberNo}</Fact>
        <Fact label="Patient's share">
          {patientPercent === null ? 'Pays everything first' : `${patientPercent}%`}
          {patientPercent !== null && ownPercent !== null && ' (this patient only)'}
        </Fact>
        <Fact label="Valid">
          {validFrom || validUntil ? [validFrom && `from ${formatDay(validFrom)}`, validUntil && `to ${formatDay(validUntil)}`].filter(Boolean).join(' ') : 'No dates given'}
        </Fact>
        <Fact label="Discount on bills">{insurer.discountPercent ? `${insurer.discountPercent}%` : 'None'}</Fact>
        <Fact label="Who claims the money">{CLAIMED_BY[insurer.claimedBy]}</Fact>
      </Box>
      {insurer.note && <Alert severity="info" sx={{ mt: 2 }}>{insurer.note}</Alert>}
      {upload.isError && <Alert severity="error" sx={{ mt: 2 }}>{upload.error.message}</Alert>}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2.5 }}>
        {hasCard && (
          <Button variant="outlined" component="a" href={cardUrl(patientId, id)} target="_blank" rel="noopener">
            See card
          </Button>
        )}
        <Button variant="outlined" color="inherit" component="label" loading={upload.isPending}>
          {hasCard ? 'Replace photo' : 'Add photo of the card'}
          <input type="file" hidden accept="image/jpeg,image/png,application/pdf" onChange={choosePhoto} aria-label={`Photo of the ${insurer.name} card`} />
        </Button>
        <Button color="inherit" onClick={onEdit}>Edit</Button>
        <Button color="error" onClick={onRemove}>Remove</Button>
      </Box>
    </Panel>
  )
}

export default InsuranceCard
