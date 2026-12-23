import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { mySharePath } from '../../constants/routes.js'
import { useMyShare } from '../../hooks/useHr.js'
import { signedMoney } from '../../utils/format.js'
import { formatPeriod, hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

/** This month so far, for somebody with a share of the fees; nothing for anyone else. */
function MySharePanel() {
  const today = hospitalDay()
  const { from } = ownMonthOf(today)
  const { data: statement } = useMyShare({ from, to: today })
  if (!statement) return null
  return (
    <Panel title="My share of fees" note={formatPeriod(from, today)} action={<Button size="small" variant="outlined" component={RouterLink} to={mySharePath({ from, to: today })}>See each line</Button>}>
      <Typography sx={{ fontWeight: 700, fontSize: '1.25rem', color: statement.totals.share < 0 ? 'error.main' : undefined }}>{signedMoney(statement.totals.share)}</Typography>
      <Typography color="textSecondary">of {signedMoney(statement.totals.cameIn)} that came in for your work</Typography>
    </Panel>
  )
}

export default MySharePanel
