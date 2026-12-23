import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import Panel from '../common/Panel.jsx'
import TrendChart from '../common/TrendChart.jsx'
import { LABOUR_TRENDS, WATERS } from '../../constants/maternity.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** One kind of number over the hours of the labour. */
function LabourTrend({ rows }) {
  const [chosen, setChosen] = useState('dilatation')
  const hasTwins = rows.some((row) => row.heartbeat2 !== null)
  const linesOf = (key) => (hasTwins && LABOUR_TRENDS[key].twins) || LABOUR_TRENDS[key].lines
  // A line needs two readings.
  const has = (name) => rows.filter((row) => Number.isFinite(row[name])).length > 1
  const kinds = Object.keys(LABOUR_TRENDS).filter((key) => Object.keys(linesOf(key)).every(has))
  const kind = kinds.includes(chosen) ? chosen : kinds[0]
  if (!kind) return null

  const { label, unit } = LABOUR_TRENDS[kind]
  const lines = linesOf(kind)
  const points = rows.filter((row) => Object.keys(lines).some((name) => Number.isFinite(row[name])))
  return (
    <Box sx={{ px: { xs: 2, md: 2.5 }, pb: 2.5 }}>
      <TextField select size="small" label="Over time" value={kind} onChange={(event) => setChosen(event.target.value)} sx={{ minWidth: 200, mt: 1, mb: 1 }}>
        {kinds.map((key) => <MenuItem key={key} value={key}>{LABOUR_TRENDS[key].label} ({LABOUR_TRENDS[key].unit})</MenuItem>)}
      </TextField>
      <TrendChart
        key={kind}
        label={label}
        unit={unit}
        names={Object.values(lines)}
        points={points.map((row) => ({ id: row.id, at: row.takenAt, values: Object.keys(lines).map((name) => row[name]), note: row.recordedBy }))}
      />
    </Box>
  )
}

/** What was seen during labour, as a line over time and one by one. `onCrossOut(row)` is left out where nothing can be changed. */
function LabourPanel({ labour, onAdd, onCrossOut }) {
  const counted = labour.filter((row) => !row.cancelledAt)
  const number = (name, label, show = (row) => row[name]) => ({ name, label, align: 'right', nowrap: true, render: (row) => (row[name] === null ? '—' : show(row)) })
  const columns = [
    {
      label: 'When',
      render: (row) => (
        <>
          <Typography noWrap sx={{ fontWeight: 600, textDecoration: row.cancelledAt ? 'line-through' : undefined }}>{formatMoment(row.takenAt)}</Typography>
          <Typography variant="body2" color="textSecondary">{row.recordedBy}</Typography>
          {row.note && <Typography variant="body2" sx={{ minWidth: 150, maxWidth: { xs: 180, sm: 'none' }, overflowWrap: 'anywhere' }}>{row.note}</Typography>}
          {row.cancelledAt && <Typography variant="body2" color="textSecondary" sx={{ maxWidth: { xs: 180, sm: 'none' }, overflowWrap: 'anywhere' }}>Crossed out by {row.cancelledBy}: {row.cancelReason}</Typography>}
        </>
      ),
    },
    number('dilatation', 'Open', (row) => `${row.dilatation} cm`),
    number('contractions', 'Contractions', (row) => `${row.contractions} in 10 min${row.contractionSeconds ? `, ${row.contractionSeconds} s` : ''}`),
    number('heartbeat', 'Baby’s heart', (row) => [row.heartbeat, row.heartbeat2].filter(Boolean).join(' and ')),
    number('pulse', 'Her pulse'),
    number('systolic', 'Pressure', (row) => `${row.systolic}/${row.diastolic}`),
    { name: 'waters', label: 'Waters', render: (row) => WATERS[row.waters] ?? '—' },
    ...(onCrossOut && counted.length ? [{ label: '', align: 'right', nowrap: true, render: (row) => !row.cancelledAt && <Button size="small" color="inherit" onClick={() => onCrossOut(row)}>Cross out</Button> }] : []),
  ]

  return (
    <Panel title="Labour" flush action={onAdd && <Button size="small" variant="outlined" onClick={onAdd}>Add a reading</Button>}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', xl: counted.length > 1 ? '440px minmax(0, 1fr)' : 'minmax(0, 1fr)' }, alignItems: 'start' }}>
        <LabourTrend rows={counted} />
        <DataTable query={{ data: labour.toReversed() }} columns={columns.filter(({ name }) => !name || labour.some((row) => row[name] !== null))} empty="Nothing written yet." />
      </Box>
    </Panel>
  )
}

export default LabourPanel
