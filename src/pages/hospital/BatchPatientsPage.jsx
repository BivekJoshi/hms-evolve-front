import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import { fullName } from '../../constants/pharmacy.js'
import { medicinePath } from '../../constants/routes.js'
import { useBatchPatients } from '../../hooks/usePharmacy.js'
import { formatDay } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Patient', render: (row) => <><Typography sx={{ fontWeight: 600 }}>{row.name ?? 'No name taken'}</Typography>{row.patientNo && <Typography variant="body2" color="textSecondary">No. {row.patientNo}{row.isHere && ', on the ward now'}</Typography>}</> },
  { label: 'Phone', nowrap: true, render: (row) => (row.phone ? <Link href={`tel:${row.phone}`} underline="hover">{row.phone}</Link> : '—') },
  { label: 'How many', align: 'right', render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.quantity}</Typography> },
  { label: 'Given on', nowrap: true, render: (row) => formatDay(row.givenAt) },
  { label: 'Bill', nowrap: true, render: (row) => (row.billNo ? `No. ${row.billNo}` : 'On a hospital stay') },
]

/** Everyone who has medicines from one batch, for when it is called back. */
function BatchPatientsPage() {
  const { batchId } = useParams()
  const [page, setPage] = useState(1)
  const query = useBatchPatients(batchId, { page })

  if (query.isPending) return <PageLoader />
  if (query.error) return <Alert severity="error">{query.error.message}</Alert>
  const { batch } = query.data

  return (
    <Box>
      <PageHeader
        title={`Who got batch ${batch.batchNo}`}
        description={
          <>
            <Link component={RouterLink} to={medicinePath(batch.medicine.id)}>{fullName(batch.medicine)}</Link>, expires {formatDay(batch.expiresOn)}. {batch.quantity} still here. Those who brought theirs back are left out.
          </>
        }
      />
      <DataTable query={query} columns={columns} empty="Nobody has any of this batch." onPageChange={setPage} />
    </Box>
  )
}

export default BatchPatientsPage
