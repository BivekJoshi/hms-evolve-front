import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import Columns from '../common/Columns.jsx'
import DataTable from '../common/DataTable.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import TrendChart from '../common/TrendChart.jsx'
import ReadingsDue from '../ward/ReadingsDue.jsx'
import { CORRECT_READINGS_FIELDS, describeVitals, READING_TRENDS, VITALS_FIELDS } from '../../constants/visit.js'
import { READINGS_FIELDS, toReadings } from '../../constants/wardChart.js'
import { bodyMass } from '../../helper/patient.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useRefreshRecord, useSection, useSectionForms } from '../../hooks/useRecords.js'
import { useSetReadings } from '../../hooks/useWardChart.js'
import { formatMoment, formatPastMoment } from '../../utils/hospitalTime.js'

const DAY = 24 * 60 * 60 * 1000
const RANGES = { 1: 'One day', 7: 'One week', 30: 'One month', 0: 'All' }
const ENOUGH = 4 // readings that make a line worth looking at

/** The latest `days` up to the last reading, the oldest first. Newest first is how they come. */
const within = (rows, days) => (days ? rows.filter((row) => Date.parse(rows[0].createdAt) - Date.parse(row.createdAt) < days * DAY) : rows).toReversed()

/** One kind of reading over time. */
function Trend({ rows }) {
  const kinds = Object.keys(READING_TRENDS).filter((key) => rows.some((row) => Object.keys(READING_TRENDS[key].lines).some((name) => Number.isFinite(row[name]))))
  const [kind, setKind] = useState(kinds[0])
  const [chosenDays, setChosenDays] = useState(null)
  const chosen = kinds.includes(kind) ? kind : kinds[0]
  if (!chosen) return null

  const { label, unit, lines } = READING_TRENDS[chosen]
  const measured = rows.filter((row) => Object.keys(lines).some((name) => Number.isFinite(row[name])))
  // The shortest time with enough to see, until somebody chooses.
  const days = chosenDays ?? ([1, 7, 30].find((count) => within(measured, count).length >= ENOUGH) || 0)
  const shown = within(measured, days)

  return (
    <Panel
      title="Over time"
      action={
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <TextField select size="small" value={chosen} onChange={(event) => setKind(event.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Reading' } }} sx={{ minWidth: 160 }}>
            {kinds.map((key) => <MenuItem key={key} value={key}>{READING_TRENDS[key].label}</MenuItem>)}
          </TextField>
          <ToggleButtonGroup exclusive size="small" value={days} onChange={(event, next) => next !== null && setChosenDays(next)} aria-label="How far back">
            {[1, 7, 30, 0].map((count) => <ToggleButton key={count} value={count}>{RANGES[count]}</ToggleButton>)}
          </ToggleButtonGroup>
        </Box>
      }
    >
      <TrendChart
        key={chosen}
        label={label}
        unit={unit}
        names={Object.values(lines)}
        points={shown.map((row) => ({ id: row.id, at: row.createdAt, values: Object.keys(lines).map((name) => row[name]), note: row.recordedBy }))}
      />
    </Panel>
  )
}

/** The latest of everything, in large numbers. */
function Latest({ rows, patient }) {
  const [latest] = rows
  const index = bodyMass(patient, rows)
  if (!latest) return null
  return (
    <Panel title="Latest">
      <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
        {[...describeVitals(latest), ...(index ? [['Body mass index', index]] : [])].map(([label, text]) => (
          <Box key={label}>
            <Typography component="dt" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{label}</Typography>
            <Typography component="dd" sx={{ m: 0, fontWeight: 700, fontSize: '1.1rem' }}>{text}</Typography>
          </Box>
        ))}
      </Box>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>{latest.recordedBy}, {formatMoment(latest.createdAt)}</Typography>
    </Panel>
  )
}

/** A column of the list, left out (by `name`) while nobody has measured it. */
const number = (name, label, unit = '') => ({ name, label, align: 'right', nowrap: true, render: (row) => (Number.isFinite(row[name]) ? `${row[name]}${unit}` : '—') })

/** Every reading of the patient, wherever it was taken: over time, one by one, and put right where it was wrong. */
function ReadingsSection({ record }) {
  const { patient, now } = record
  const query = useSection(patient.id, 'readings')
  const { ask, dialogs } = useSectionForms(patient.id, 'readings')
  const schedule = useFormDialog({ every: useSetReadings() })
  const refresh = useRefreshRecord(patient.id)
  const canTake = !patient.diedAt
  const stay = now.stay?.status === 'ADMITTED' ? now.stay : null
  const stayId = stay?.id

  const take = () => ask({ title: 'Take readings', text: 'Leave out anything you did not measure.', fields: VITALS_FIELDS, change: (values) => ({ part: 'readings', values }), submitLabel: 'Save readings' })
  const correct = (row) =>
    ask({
      title: `Readings of ${formatPastMoment(row.createdAt)}`,
      text: 'Put in all of them as they should be.',
      fields: CORRECT_READINGS_FIELDS,
      initialValues: { ...row, reason: '' },
      change: (values) => ({ part: `readings/${row.id}/correct`, values }),
      submitLabel: 'Correct',
    })
  const changeSchedule = () =>
    schedule.open('every', {
      title: 'How often to take readings',
      fields: READINGS_FIELDS,
      initialValues: { hours: stay?.readingsEvery ?? 0 },
      toPayload: (values) => ({ id: stayId, ...toReadings(values) }),
      submitLabel: 'Save',
      onSaved: refresh,
    })

  const columns = [
    { label: 'When', nowrap: true, render: (row) => formatPastMoment(row.createdAt) },
    { name: 'systolic', label: 'Pressure', align: 'right', nowrap: true, render: (row) => (row.systolic ? `${row.systolic}/${row.diastolic}` : '—') },
    number('pulse', 'Pulse'),
    number('temperature', '°F'),
    number('oxygen', 'Oxygen', '%'),
    number('respiration', 'Breaths'),
    number('pain', 'Pain'),
    number('weight', 'kg'),
    number('height', 'cm'),
    {
      label: 'Taken by',
      render: (row) => (
        <>
          {row.recordedBy}
          {row.replaced && (
            <Typography variant="body2" color="textSecondary" sx={{ minWidth: 220 }}>
              Corrected {formatPastMoment(row.correctedAt)}: {row.correctReason}. It said {describeVitals(row.replaced).map(([, text]) => text).join(', ')} ({row.replaced.recordedBy}).
            </Typography>
          )}
        </>
      ),
    },
    { label: '', align: 'right', render: (row) => <Button size="small" color="inherit" onClick={() => correct(row)}>Correct</Button> },
  ]

  return (
    <Section query={query}>
      {({ rows, total }) => (
        <>
          <Columns
            sideFirst
            sideWidth="320px"
            side={
              <>
                {canTake && <Button variant="contained" onClick={take}>Take readings</Button>}
                <Latest rows={rows} patient={patient} />
                {stay && <ReadingsDue readingsEvery={stay.readingsEvery} nextReadingAt={stay.nextReadingAt} onChange={changeSchedule} />}
              </>
            }
          >
            {rows.length ? <Trend rows={rows} /> : <Typography color="textSecondary">No readings taken yet.</Typography>}
          </Columns>
          {rows.length > 0 && (
            <Box sx={{ mt: 2.5 }}>
              <DataTable query={{ data: rows }} columns={columns.filter(({ name }) => !name || rows.some((row) => Number.isFinite(row[name])))} />
              {total > rows.length && <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>Showing the latest {rows.length} of {total}.</Typography>}
            </Box>
          )}
          <FormDialogs {...dialogs} />
          <FormDialogs {...schedule} />
        </>
      )}
    </Section>
  )
}

export default ReadingsSection
