import Alert from '@mui/material/Alert'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { sayFollowUp } from '../../helper/followUp.js'
import { formatMoney } from '../../utils/format.js'

/** Why a visit costs less than usual, and the way to charge all of it. A free one is only paid for when all of it is charged. */
function FullFee({ visit, checked, onChange }) {
  const { consultationFee, followUp } = visit
  return (
    <Alert severity="info">
      {sayFollowUp(visit)}.
      {consultationFee > 0 ? (
        <FormControlLabel
          sx={{ display: 'flex', mt: 0.5 }}
          control={<Checkbox size="small" checked={checked} onChange={(event) => onChange(event.target.checked)} />}
          label={`They come with something new: charge the full fee of ${formatMoney(followUp.fullFee)}`}
        />
      ) : (
        ' They come with something new, so the full fee is charged.'
      )}
    </Alert>
  )
}

export default FullFee
