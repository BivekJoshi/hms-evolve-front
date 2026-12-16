import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import EntryList from './EntryList.jsx'
import Section from './Section.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import PrescriptionSheet from '../visit/PrescriptionSheet.jsx'
import { REASON_FIELDS } from '../../constants/record.js'
import { admissionPath, visitPath } from '../../constants/routes.js'
import { describeDose, NOTE_KINDS } from '../../constants/visit.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

const STATE = { TAKEN: { label: 'Taken now', color: 'success' }, STOPPED: { label: 'Stopped', color: 'error' } }

const sayStop = ({ stoppedBy, stoppedAt, reason }) => `Stopped by ${stoppedBy}, ${formatPastDay(stoppedAt)}${reason ? `: ${reason}` : ''}`

/** One medicine in a list. `source` says where it comes from, where that isn't clear. */
const toEntry = ({ medicine, source, onStop }) => ({
  id: medicine.id,
  title: medicine.name,
  chip: medicine.stop ? <StatusChip status="STOPPED" meta={STATE} /> : !source && medicine.isTaken && <StatusChip status="TAKEN" meta={STATE} />,
  isPast: Boolean(medicine.stop),
  lines: [[describeDose(medicine), medicine.instructions].filter(Boolean).join('. '), medicine.stop && sayStop(medicine.stop)],
  by: source,
  action: onStop && !medicine.stop && medicine.isTaken && <Button size="small" color="error" onClick={() => onStop(medicine)}>Stop</Button>,
})

/** What the patient takes now, and every prescription behind it. Doctors stop a medicine here, and print again. */
function MedicinesSection({ record, isDoctor, onPrint }) {
  const { patient, hospital, now } = record
  const query = useSection(patient.id, 'medicines')
  const { ask, dialogs } = useSectionForms(patient.id, 'medicines')
  const place = now.visit ? visitPath(now.visit.id) : now.stay?.status === 'ADMITTED' && admissionPath(now.stay.id)

  const stop = (medicine) =>
    ask({
      title: `Stop ${medicine.name}?`,
      text: 'From now on nobody can give it out, on the ward or at the pharmacy. Tell the patient as well.',
      fields: REASON_FIELDS,
      change: (values) => ({ part: `medicines/${medicine.id}/stop`, values }),
      submitLabel: 'Stop medicine',
    })
  // A stopped medicine doesn't go on paper again.
  const print = (row) => onPrint(<PrescriptionSheet hospital={hospital} patient={patient} doctor={row.doctor} consultation={{ ...row, medicines: row.medicines.filter((medicine) => !medicine.stop) }} />)

  return (
    <Section query={query}>
      {({ rows, total }) => {
        const taken = rows.flatMap((row) => row.medicines.filter((medicine) => medicine.isTaken).map((medicine) => ({ medicine, source: `${row.doctor.name}, since ${formatPastDay(row.finishedAt)}`, onStop: isDoctor && stop })))
        return (
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            <Panel
              title="Takes now"
              note="Worked out from how long each was prescribed for"
              action={isDoctor && place && <Button size="small" variant="contained" component={RouterLink} to={place}>Prescribe</Button>}
            >
              <EntryList empty="Nothing that was prescribed here." items={taken.map(toEntry)} />
              {isDoctor && !place && !patient.diedAt && <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>A new prescription is written in a visit or a stay.</Typography>}
            </Panel>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 2.5, alignItems: 'start' }}>
              {rows.map((row) => (
                <Panel
                  key={row.id}
                  title={formatPastDay(row.finishedAt)}
                  note={[NOTE_KINDS[row.kind].label, row.doctor.name, row.diagnosis].filter(Boolean).join(' · ')}
                  action={
                    isDoctor && row.kind !== 'ROUND' && row.medicines.some((medicine) => !medicine.stop) && (
                      <Button size="small" variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => print(row)}>Print</Button>
                    )
                  }
                >
                  <EntryList items={row.medicines.map((medicine) => toEntry({ medicine }))} />
                </Panel>
              ))}
            </Box>
            {total > rows.length && <Typography variant="body2" color="textSecondary">Showing the latest {rows.length} of {total}.</Typography>}
            <FormDialogs {...dialogs} />
          </Box>
        )
      }}
    </Section>
  )
}

export default MedicinesSection
