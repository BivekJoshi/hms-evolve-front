import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import ControlDialog from '../../components/lab/ControlDialog.jsx'
import { CONTROL_STATUS, controlStatus } from '../../constants/labSafety.js'
import { controlPath } from '../../constants/routes.js'
import { useControls } from '../../hooks/useLabSafety.js'
import { formatMoment, formatPastDay } from '../../utils/hospitalTime.js'

const lastRun = ({ targets }) => targets.flatMap((target) => target.runs).sort((a, b) => b.id - a.id)[0]

const columns = [
  {
    label: 'Control',
    render: (row) => (
      <>
        <Link component={RouterLink} to={controlPath(row.id)} sx={{ fontWeight: 600 }}>{row.name}</Link>
        <Typography variant="body2" color="textSecondary">Lot {row.lotNo}</Typography>
      </>
    ),
  },
  { label: 'For', wide: true, render: (row) => [...new Set(row.targets.map((target) => target.partName))].join(', ') },
  { label: 'Expires', nowrap: true, render: (row) => formatPastDay(row.expiresOn) },
  {
    label: 'Last run',
    render: (row) => {
      const run = lastRun(row)
      return run ? <>{formatMoment(run.createdAt)}<Typography variant="body2" color="textSecondary">{run.runBy}</Typography></> : 'Never'
    },
  },
  { label: 'Status', render: (row) => <StatusChip status={controlStatus(row)} meta={CONTROL_STATUS} /> },
]

/** Controls: samples whose content is known, measured every day to see whether the lab measures right. */
function ControlsPage() {
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)

  return (
    <>
      <PageHeader
        title="Quality control"
        description="Run each control once a day. While one is off or not run, results of its tests need a reason."
        action={<Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => setAdding(true)}>Add control</Button>}
      />
      <DataTable query={useControls()} columns={columns} empty="No controls yet. Without one, results are entered as before." />
      {adding && <ControlDialog onClose={() => setAdding(false)} onSaved={({ control }) => navigate(controlPath(control.id))} />}
    </>
  )
}

export default ControlsPage
