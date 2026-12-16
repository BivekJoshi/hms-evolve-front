import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { formatMoment, hasPassed } from '../../utils/hospitalTime.js'

/** When readings are due for a patient in a bed, and how often. Without `onChange` it is only to read. */
function ReadingsDue({ readingsEvery, nextReadingAt, isHere = true, onChange }) {
  const isDue = isHere && nextReadingAt && hasPassed(nextReadingAt)
  return (
    <Panel title="Readings due" action={isHere && onChange && <Button size="small" variant="outlined" onClick={onChange}>Change</Button>}>
      {!readingsEvery && <Typography color="textSecondary">No schedule.</Typography>}
      {readingsEvery && (
        <>
          <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: isDue ? 'error.main' : 'text.primary' }}>
            {isDue ? 'Due since ' : 'Next at '}
            {formatMoment(nextReadingAt)}
          </Typography>
          <Typography variant="body2" color="textSecondary">{readingsEvery === 1 ? 'Every hour' : `Every ${readingsEvery} hours`}</Typography>
        </>
      )}
    </Panel>
  )
}

export default ReadingsDue
