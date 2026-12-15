import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Amounts from './Amounts.jsx'
import Panel from '../common/Panel.jsx'
import { DEPOSIT_POTS } from '../../constants/billing.js'
import { ROUTES } from '../../constants/routes.js'

/** Money held for patients: at the start, what changed, and at the end. */
function DepositReport({ data }) {
  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
        {data.pots.map((row) => (
          <Panel key={row.pot} title={DEPOSIT_POTS[row.pot]}>
            <Amounts
              rows={[
                ['Held at the start', row.opening],
                ['Paid in', row.paidIn],
                ['Used for bills', row.used],
                row.refunded !== 0 && ['Back from refunded bills', row.refunded],
                ['Given back to patients', row.paidOut],
                ['Held at the end', row.closing, true],
              ]}
            />
          </Panel>
        ))}
      </Box>
      <Typography color="text.secondary">
        This money belongs to the patients. {data.patientsNow === 1 ? '1 patient has' : `${data.patientsNow} patients have`} a deposit today:{' '}
        <Link component={RouterLink} to={ROUTES.DEPOSITS}>see who</Link>.
      </Typography>
    </Box>
  )
}

export default DepositReport
