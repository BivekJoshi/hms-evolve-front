import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Columns from '../../components/common/Columns.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import PackageReportSheet from '../../components/package/PackageReportSheet.jsx'
import { IMAGING_STATUS } from '../../constants/imaging.js'
import { LAB_STATUS } from '../../constants/lab.js'
import { PACKAGE_STATUS } from '../../constants/packages.js'
import { billPath, imagingOrderPath, labOrderPath, patientPath } from '../../constants/routes.js'
import { patientFacts } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { usePackageSale } from '../../hooks/usePackages.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** One of the two orders: what was asked for, and for those who see results which of them are there. */
function OrderPanel({ title, order, progress, meta, items, to }) {
  return (
    <Panel flush title={title} note={`${progress.ready} of ${progress.count} ready`} action={<Button size="small" component={RouterLink} to={to} aria-label={`Open ${title}`}>Open</Button>}>
      <Box sx={{ px: { xs: 2, md: 2.5 }, pb: 1.5 }}><StatusChip status={order.status} meta={meta} /></Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {items.map((item) => (
          <Box component="li" key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, px: { xs: 2, md: 2.5 }, py: 1.125, borderTop: `1px solid ${tokens.lineSoft}` }}>
            <Typography sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{item.name}</Typography>
            {item.report && <Typography variant="body2" color="textSecondary" sx={{ whiteSpace: 'nowrap' }}>Reported</Typography>}
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

/** One package that was sold: how far it is, and one paper with all its results for those who may print them. */
function PackageSalePage() {
  const { packageSaleId } = useParams()
  const { can } = useAuth()
  const { data: sale, isPending, error } = usePackageSale(packageSaleId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, bill, labOrder, imagingOrder } = sale
  const hasReport = [...(labOrder?.tests ?? []), ...(imagingOrder?.studies ?? [])].some((item) => item.report)
  const labAt = can('lab:view') ? labOrderPath : () => patientPath(patient.id, 'lab')
  const scansAt = can('imaging:view') ? imagingOrderPath : () => patientPath(patient.id, 'scans')

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          name={can('record:view') ? <Link component={RouterLink} to={patientPath(patient.id)} color="inherit">{patient.name}</Link> : patient.name}
          status={<StatusChip status={sale.status} meta={PACKAGE_STATUS} />}
          facts={[
            ['Package', sale.name],
            ...patientFacts(patient),
            ['Phone', patient.phone],
            ['Sold', formatPastMoment(sale.createdAt)],
            ['Sold by', sale.soldBy],
            ['Paid', bill && formatMoney(bill.total)],
          ]}
          action={
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {bill && <Button variant="outlined" component={RouterLink} to={billPath(bill.id)}>Open receipt</Button>}
              {hasReport && <Button variant="contained" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print results</Button>}
            </Box>
          }
        />
        {sale.note && <Alert severity="info" sx={{ mb: 2.5 }}>{sale.note}</Alert>}
        {!labOrder && !imagingOrder && <Alert severity="info">There are no tests in this package, so there are no results to wait for.</Alert>}
        <Columns sideWidth="minmax(0, 1fr)" side={labOrder && imagingOrder && <OrderPanel title="Radiology" order={imagingOrder} progress={sale.imaging} meta={IMAGING_STATUS} items={imagingOrder.studies} to={scansAt(imagingOrder.id)} />}>
          {labOrder && <OrderPanel title="Laboratory" order={labOrder} progress={sale.lab} meta={LAB_STATUS} items={labOrder.tests} to={labAt(labOrder.id)} />}
          {imagingOrder && !labOrder && <OrderPanel title="Radiology" order={imagingOrder} progress={sale.imaging} meta={IMAGING_STATUS} items={imagingOrder.studies} to={scansAt(imagingOrder.id)} />}
        </Columns>
      </Box>
      {hasReport && <PackageReportSheet sale={sale} />}
    </>
  )
}

export default PackageSalePage
