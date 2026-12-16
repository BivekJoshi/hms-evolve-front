import { Link as RouterLink, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Tab from '@mui/material/Tab'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { HOSPITAL_TYPES, KYB_QUEUE_TABS, KYB_STATUS } from '../../constants/kyb.js'
import { BILLING_CYCLES } from '../../constants/plans.js'
import { adminKybReviewPath } from '../../constants/routes.js'
import { useKybQueue } from '../../hooks/usePlatformKyb.js'
import { tokens } from '../../theme/tokens.js'
import { formatDate } from '../../utils/format.js'

const TYPE_LABELS = Object.fromEntries(HOSPITAL_TYPES.map((type) => [type.value, type.label]))

function KybQueuePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('status')
  const tab = KYB_QUEUE_TABS.find((item) => item.status === requested) ?? KYB_QUEUE_TABS[0]
  const { data, isPending, error } = useKybQueue(tab.status)

  const counts = data?.counts ?? {}
  const rows = data?.rows ?? []

  return (
    <Box>
      <PageHeader title="Verifications" description="Check each hospital's details and documents, then approve it or send it back." />

      <Paper variant="outlined" sx={{ borderColor: tokens.line, overflow: 'hidden' }}>
        <Tabs
          value={tab.status}
          onChange={(event, status) => setSearchParams({ status })}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ px: 1, borderBottom: `1px solid ${tokens.line}` }}
        >
          {KYB_QUEUE_TABS.map((item) => (
            <Tab key={item.status} value={item.status} label={`${item.label} (${counts[item.status] ?? 0})`} />
          ))}
        </Tabs>

        {isPending && <PageLoader />}
        {error && <Alert severity="error" sx={{ m: 2 }}>{error.message}</Alert>}

        {!isPending && !error && rows.length === 0 && (
          <Typography color="textSecondary" sx={{ px: 3, py: 6, textAlign: 'center' }}>
            {tab.empty}
          </Typography>
        )}

        {rows.length > 0 && (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hospital</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Plan</TableCell>
                  <TableCell>{tab.dateLabel}</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">
                    {/* Visually hidden label. Pixel strings: in sx, width: 1 would mean 100%. */}
                    <Box
                      component="span"
                      sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
                    >
                      Actions
                    </Box>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.hospitalId} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600 }}>{row.hospital.name}</Typography>
                      {row.legalName && row.legalName !== row.hospital.name && (
                        <Typography variant="body2" color="textSecondary">
                          {row.legalName}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{TYPE_LABELS[row.hospitalType] ?? '—'}</TableCell>
                    <TableCell>{row.city ?? '—'}</TableCell>
                    <TableCell>
                      {row.hospital.plan ? (
                        <>
                          {row.hospital.plan.name}
                          <Typography variant="body2" color="textSecondary">
                            {BILLING_CYCLES[row.hospital.billingCycle]?.label}
                          </Typography>
                        </>
                      ) : (
                        <Typography component="span" color="textSecondary">Not chosen</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(row[tab.dateField])}</TableCell>
                    <TableCell>
                      <StatusChip status={row.status} meta={KYB_STATUS} />
                    </TableCell>
                    <TableCell align="right">
                      <Button component={RouterLink} to={adminKybReviewPath(row.hospitalId)} size="small" variant="outlined">
                        {row.status === 'SUBMITTED' ? 'Review' : 'View'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  )
}

export default KybQueuePage
