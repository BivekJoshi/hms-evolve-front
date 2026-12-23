import { Link as RouterLink, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import FormDialogs from '../components/common/FormDialogs.jsx'
import { ROUTES } from '../constants/routes.js'
import { noticePath } from '../helper/noticePath.js'
import { useAnswerCritical, useCritical } from '../hooks/useLabSafety.js'
import { useUnread } from '../hooks/useTeam.js'
import { tokens } from '../theme/tokens.js'
import { formatMoment } from '../utils/hospitalTime.js'

const SHOWN = 3

/** Critical lab results over every page of a doctor's, until someone has answered them. The lab only sees how many. */
function CriticalBanner() {
  const { openAnswer, dialogs, isDoctor } = useAnswerCritical()
  const { data: counts } = useUnread(true)
  const { pathname } = useLocation()
  // The page of critical results lists them itself.
  const count = pathname === ROUTES.CRITICAL ? 0 : (counts?.critical ?? 0)
  const { data } = useCritical({ list: 'OPEN', page: 1 }, { enabled: isDoctor && count > 0 })
  const rows = count ? (data?.rows.slice(0, SHOWN) ?? []) : []

  return (
    <>
      {count > 0 && !isDoctor && (
        <Alert severity="error" sx={{ mb: 2.5, '@media print': { display: 'none' } }} action={<Button color="inherit" size="small" component={RouterLink} to={ROUTES.CRITICAL}>Show</Button>}>
          {count === 1 ? 'A critical result has not been answered yet.' : `${count} critical results have not been answered yet.`}
        </Alert>
      )}
      {rows.length > 0 && isDoctor && (
        <Box component="section" aria-label="Critical results" sx={{ mb: 2.5, borderRadius: '10px', border: `1px solid ${tokens.brick}`, bgcolor: tokens.brickTint, overflow: 'hidden', '@media print': { display: 'none' } }}>
          {rows.map((row, index) => (
            <Box key={row.id} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, px: { xs: 2, md: 2.5 }, py: 1.25, borderTop: index ? `1px solid ${tokens.surface}` : 'none' }}>
              <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, color: tokens.brick }}>Critical: {row.summary}</Typography>
                <Typography variant="body2">
                  {row.canOpen ? <Link component={RouterLink} to={noticePath(row)} sx={{ fontWeight: 600 }}>{row.patient.name}</Link> : <strong>{row.patient.name}</strong>}
                  {row.bed ? `, ${row.bed.wardName}, bed ${row.bed.bedName}` : row.patient.phone && <>, <Link href={`tel:${row.patient.phone}`}>{row.patient.phone}</Link></>}
                  {`, ${formatMoment(row.createdAt)}`}
                  {row.doctor && `, ordered by ${row.doctor.name}`}
                </Typography>
              </Box>
              <Button variant="contained" color="error" size="small" onClick={() => openAnswer(row)}>Confirm</Button>
            </Box>
          ))}
          {count > rows.length && (
            <Box sx={{ px: { xs: 2, md: 2.5 }, py: 1, borderTop: `1px solid ${tokens.surface}` }}>
              <Link component={RouterLink} to={ROUTES.CRITICAL} variant="body2" sx={{ fontWeight: 600 }}>Show all {count}</Link>
            </Box>
          )}
        </Box>
      )}
      <FormDialogs {...dialogs} />
    </>
  )
}

export default CriticalBanner
