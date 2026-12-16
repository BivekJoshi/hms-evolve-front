import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import DepositAccount from '../../components/billing/DepositAccount.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import { useDeposit } from '../../hooks/useDeposits.js'
import { usePaper } from '../../hooks/usePaper.js'

/** One patient's money here, for those who work with money and not with the patient's record. */
function DepositPage() {
  const { patientId } = useParams()
  const { data: account, isPending, error } = useDeposit(patientId)
  const { paper, print } = usePaper()

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient } = account

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader name={patient.name} facts={[['Patient no.', patient.patientNo], ['Phone', patient.phone]]} />
        <DepositAccount account={account} onPrint={print} />
      </Box>
      {paper}
    </>
  )
}

export default DepositPage
