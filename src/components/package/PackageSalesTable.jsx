import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { PACKAGE_STATUS } from '../../constants/packages.js'
import { packageSalePath } from '../../constants/routes.js'
import { sayProgress } from '../../helper/packages.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

const describe = ({ lab, imaging }) => [lab && `Lab ${sayProgress(lab)}`, imaging && `Radiology ${sayProgress(imaging)}`].filter(Boolean).join(' · ')

/** Packages that were sold, and how far each is. `ofPatient`: all of them are one patient's, on their own page. */
function PackageSalesTable({ ofPatient = false, ...table }) {
  const columns = [
    { label: 'Package', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
    !ofPatient && {
      label: 'Patient',
      render: (row) => (
        <>
          {row.patient.name}
          <Typography variant="body2" color="textSecondary">No. {row.patient.patientNo}</Typography>
        </>
      ),
    },
    { label: 'Sold', render: (row) => formatPastMoment(row.createdAt) },
    { label: 'By', wide: true, render: (row) => row.soldBy },
    {
      label: 'How far',
      render: (row) => (
        <>
          <StatusChip status={row.status} meta={PACKAGE_STATUS} />
          {row.status !== 'REFUNDED' && <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>{describe(row)}</Typography>}
        </>
      ),
    },
    { label: 'Actions', align: 'right', render: (row) => <Button size="small" variant="outlined" component={RouterLink} to={packageSalePath(row.id)}>Open</Button> },
  ].filter(Boolean)
  return <DataTable columns={columns} {...table} />
}

export default PackageSalesTable
