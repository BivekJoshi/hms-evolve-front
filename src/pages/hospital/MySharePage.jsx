import { useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import SharePeriod from '../../components/share/SharePeriod.jsx'
import ShareStatement from '../../components/share/ShareStatement.jsx'
import { toSharePeriod } from '../../helper/share.js'
import { useMyShare } from '../../hooks/useHr.js'
import { formatPeriod } from '../../utils/hospitalTime.js'

/** A doctor's own share of the fees, also for the month that is running. */
function MySharePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = toSharePeriod(searchParams)
  const { data: statement, isPending, error, isPlaceholderData } = useMyShare(params)

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader title="My share of fees" description={statement && formatPeriod(statement.from, statement.to)} />
      </Box>
      {statement !== null && <SharePeriod params={params} run={statement?.run} onChange={(next) => setSearchParams(next, { replace: true })} canPrint={Boolean(statement) && !isPlaceholderData} />}
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {statement === null && !error && <Alert severity="info">You have no share of the fees. Your admin sets it on your staff page.</Alert>}
      {statement && !error && <ShareStatement statement={statement} isOwn isOld={isPlaceholderData} />}
    </>
  )
}

export default MySharePage
