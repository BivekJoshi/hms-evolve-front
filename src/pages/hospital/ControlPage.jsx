import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import ControlChart from '../../components/lab/ControlChart.jsx'
import ControlDialog from '../../components/lab/ControlDialog.jsx'
import ControlRunForm from '../../components/lab/ControlRunForm.jsx'
import { CONTROL_RULES, CONTROL_STATUS, controlStatus, VERDICTS } from '../../constants/labSafety.js'
import { controlPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useControl, useSwitchControl } from '../../hooks/useLabSafety.js'
import { formatMoment, formatPastDay } from '../../utils/hospitalTime.js'

const SHOWN = 12 // runs listed before "Show all"

const away = (run) => `${run.distance > 0 ? '+' : run.distance < 0 ? '−' : ''}${Math.abs(run.distance).toFixed(1)} SD`

const runColumns = [
  { label: 'When', nowrap: true, render: (run) => formatMoment(run.createdAt) },
  { label: 'Part', render: (run) => run.partName },
  { label: 'Result', nowrap: true, align: 'right', render: (run) => <Typography sx={{ fontWeight: 600 }}>{run.value} {run.unit}</Typography> },
  { label: 'From the mean', nowrap: true, align: 'right', render: away },
  { label: 'Verdict', render: (run) => <><StatusChip status={run.verdict} meta={VERDICTS} />{run.rule && <Typography variant="body2" color="textSecondary">{CONTROL_RULES[run.rule]} ({run.rule})</Typography>}</> },
  { label: 'Note', wide: true, render: (run) => run.note ?? '—' },
  { label: 'By', nowrap: true, render: (run) => run.runBy },
]

/** One control: its runs against what it should measure, and writing down the next one. */
function ControlPage() {
  const { controlId } = useParams()
  const navigate = useNavigate()
  const { can } = useAuth()
  const query = useControl(controlId)
  const { data: control, isPending, error } = query
  const toggle = useSwitchControl()
  const [renewing, setRenewing] = useState(false)
  const [showsAll, setShowsAll] = useState(false)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, isActive, isExpired, targets } = control
  const runs = targets
    .flatMap((target) => target.runs.map((run) => ({ ...run, partName: target.partName, unit: target.unit, distance: (run.value - target.mean) / target.sd })))
    .sort((a, b) => b.id - a.id)

  return (
    <Box>
      <RecordHeader
        name={control.name}
        status={<StatusChip status={controlStatus(control)} meta={CONTROL_STATUS} />}
        facts={[['Lot', control.lotNo], ['Expires', formatPastDay(control.expiresOn)], ['Tests', [...new Set(targets.map((target) => target.test.name))].join(', ')]]}
        action={
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button color="inherit" onClick={() => toggle.mutate({ id, isActive: !isActive })} loading={toggle.isPending}>{isActive ? 'Switch off' : 'Use again'}</Button>
            <Button variant="outlined" color="inherit" onClick={() => setRenewing(true)}>New lot</Button>
          </Box>
        }
      />
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }}>{toggle.error.message}</Alert>}
      <Columns sideWidth="360px" sideFirst side={can('lab:work') && isActive && !isExpired && <ControlRunForm control={control} />}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', xl: targets.length > 1 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }, gap: 2.5 }}>
          {targets.map((target) => (
            <Panel key={target.id} title={target.partName} note={target.test.name === target.partName ? undefined : target.test.name}>
              <ControlChart target={target} />
            </Panel>
          ))}
        </Box>
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1.25 }}>Latest runs</Typography>
          <DataTable query={{ data: showsAll ? runs : runs.slice(0, SHOWN) }} columns={runColumns} empty="No runs yet." />
          {runs.length > SHOWN && !showsAll && <Button color="inherit" onClick={() => setShowsAll(true)} sx={{ mt: 1 }}>Show all {runs.length} runs</Button>}
        </Box>
      </Columns>
      {renewing && <ControlDialog from={control} onClose={() => setRenewing(false)} onSaved={({ control: next }) => { setRenewing(false); navigate(controlPath(next.id)) }} />}
    </Box>
  )
}

export default ControlPage
