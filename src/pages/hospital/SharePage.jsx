import { Link as RouterLink, useParams, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import SharePeriod from '../../components/share/SharePeriod.jsx'
import ShareStatement from '../../components/share/ShareStatement.jsx'
import { staffMemberPath } from '../../constants/routes.js'
import { toSharePeriod } from '../../helper/share.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useShareOf, useSharesFile } from '../../hooks/useHr.js'
import { formatPeriod } from '../../utils/hospitalTime.js'

/** One doctor's statement, for those who manage pay. The address keeps the days or the payroll. */
function SharePage() {
  const { staffId } = useParams()
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const params = toSharePeriod(searchParams)
  const { data: statement, isPending, error, isPlaceholderData } = useShareOf(staffId, params)
  const file = useSharesFile()

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader
          title={statement ? `Share of fees, ${statement.doctor.name}` : 'Share of fees'}
          description={statement && formatPeriod(statement.from, statement.to)}
          action={can('hr:manage') && <Button variant="outlined" color="inherit" component={RouterLink} to={staffMemberPath(staffId)}>Staff details</Button>}
        />
      </Box>
      <SharePeriod
        params={params}
        run={statement?.run}
        onChange={(next) => setSearchParams(next, { replace: true })}
        file={file}
        onDownload={() => file.mutate({ ...params, staffId, name: `share-of-fees-${statement?.from}-to-${statement?.to}-${statement?.doctor.name}` })}
        canPrint={Boolean(statement) && !isPlaceholderData}
      />
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {statement && !error && <ShareStatement statement={statement} isOld={isPlaceholderData} />}
    </>
  )
}

export default SharePage
