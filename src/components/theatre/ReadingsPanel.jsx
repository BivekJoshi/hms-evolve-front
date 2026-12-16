import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DataTable from '../common/DataTable.jsx'
import Panel from '../common/Panel.jsx'
import { CROSS_OUT_FIELDS, READY_SCORE, readingFields, readingPayload } from '../../constants/theatre.js'
import { newRequestKey } from '../../helper/billMath.js'
import { formatTime, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

/** Readings during the anaesthetic and in recovery, with the score that says when someone may go back to the ward. */
function ReadingsPanel({ surgery, canWork, dialogs }) {
  const { id, status, inRoomAt, readings } = surgery
  if (!inRoomAt || (!canWork && !readings.length)) return null
  const isRecovery = status === 'RECOVERY' || status === 'DONE'

  const write = () => {
    const requestKey = newRequestKey()
    dialogs.open('reading', {
      title: isRecovery ? 'Reading in recovery' : 'Reading during the anaesthetic',
      fields: readingFields(isRecovery),
      initialValues: { takenAt: toLocalInput(status === 'DONE' ? surgery.backOnWardAt : undefined) },
      toPayload: ({ takenAt, ...values }) => ({ id, requestKey, takenAt: toMoment(takenAt), ...readingPayload(values) }),
      submitLabel: 'Save reading',
    })
  }
  const crossOut = (row) =>
    dialogs.open('cancelReading', {
      title: `Cross out the reading of ${formatTime(row.takenAt)}?`,
      fields: CROSS_OUT_FIELDS,
      toPayload: (values) => ({ id, lineId: row.id, ...values }),
      submitLabel: 'Cross out',
    })

  // Only what was measured gets a column: in recovery nobody writes down carbon dioxide.
  const measured = (column) => readings.some((row) => row[column.field] !== null)
  const columns = [
    {
      label: 'Time',
      render: (row) => (
        <>
          <Typography noWrap sx={{ fontWeight: 600, textDecoration: row.cancelledAt ? 'line-through' : undefined }}>{formatTime(row.takenAt)}</Typography>
          <Typography variant="body2" color="textSecondary">{row.inRecovery ? 'Recovery' : 'Anaesthetic'}, {row.recordedBy}</Typography>
          {row.note && <Typography variant="body2">{row.note}</Typography>}
          {row.cancelledAt && <Typography variant="body2" color="textSecondary">Crossed out: {row.cancelReason}</Typography>}
        </>
      ),
    },
    { label: 'Pressure', nowrap: true, render: (row) => (row.systolic ? `${row.systolic}/${row.diastolic}` : '—') },
    ...[
      { field: 'pulse', label: 'Pulse' },
      { field: 'oxygen', label: 'Oxygen', unit: '%' },
      { field: 'respiration', label: 'Breaths', wide: true },
      { field: 'carbonDioxide', label: 'CO₂', wide: true },
      { field: 'temperature', label: '°F', wide: true },
      { field: 'pain', label: 'Pain', wide: true },
    ]
      .filter(measured)
      .map(({ field, label, unit = '', wide }) => ({ label, wide, align: 'right', render: (row) => (row[field] === null ? '—' : `${row[field]}${unit}`) })),
    ...(measured({ field: 'scoreTotal' }) ? [{ label: 'Score', align: 'right', nowrap: true, render: (row) => (row.score ? <Typography component="span" color={row.scoreTotal < READY_SCORE && !row.cancelledAt ? 'error' : undefined} sx={{ fontWeight: 700 }}>{row.scoreTotal} of 10</Typography> : '—') }] : []),
    ...(canWork && readings.some((row) => !row.cancelledAt)
      ? [{ label: 'Actions', align: 'right', nowrap: true, render: (row) => !row.cancelledAt && <Button size="small" color="inherit" aria-label={`Cross out the reading of ${formatTime(row.takenAt)}`} onClick={() => crossOut(row)}>Cross out</Button> }]
      : []),
  ]

  return (
    <Panel title="Readings" flush note={status === 'RECOVERY' ? `Ready for the ward from a score of ${READY_SCORE}` : undefined} action={canWork && <Button size="small" variant={status === 'DONE' ? 'text' : 'contained'} onClick={write}>Write a reading</Button>}>
      <DataTable query={{ data: readings }} columns={columns} empty="No readings yet." />
    </Panel>
  )
}

export default ReadingsPanel
