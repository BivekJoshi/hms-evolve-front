import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import PriorityMark from './PriorityMark.jsx'
import { describeVitals } from '../../constants/visit.js'
import { triageLabel } from '../../helper/emergency.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** How urgent it is and was, with what was measured then. The latest one counts. */
function TriagePanel({ visit, onTriage }) {
  return (
    <Panel title="How urgent" action={visit.isStillThere && <Button size="small" variant={visit.priority ? 'outlined' : 'contained'} onClick={() => onTriage(visit)}>{triageLabel(visit)}</Button>}>
      {visit.triages.length === 0 && <Typography color="textSecondary">Nobody has looked at this patient yet.</Typography>}
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {visit.triages.map(({ id, priority, note, vitals, createdBy, createdAt }, index) => (
          <Box component="li" key={id} sx={{ py: 1.5, '&:first-of-type': { pt: 0 }, '&:not(:first-of-type)': { borderTop: `1px solid ${tokens.lineSoft}` } }}>
            <Box sx={{ opacity: index ? 0.75 : 1 }}><PriorityMark priority={priority} withLabel /></Box>
            {note && <Typography sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{note}</Typography>}
            {vitals && (
              <Box component="dl" sx={{ m: 0, mt: 1, display: 'flex', flexWrap: 'wrap', columnGap: 3, rowGap: 0.75 }}>
                {describeVitals(vitals).map(([label, text]) => (
                  <Box key={label}>
                    <Typography component="dt" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{label}</Typography>
                    <Typography component="dd" sx={{ m: 0, fontWeight: index ? 500 : 700 }}>{text}</Typography>
                  </Box>
                ))}
              </Box>
            )}
            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.75 }}>{createdBy}, {formatMoment(createdAt)}{index ? '. Changed since' : ''}</Typography>
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

export default TriagePanel
