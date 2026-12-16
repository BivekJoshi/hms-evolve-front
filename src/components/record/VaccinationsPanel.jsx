import Button from '@mui/material/Button'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { REASON_FIELDS, VACCINATION_FIELDS } from '../../constants/record.js'
import { formatPastDay, hospitalDay } from '../../utils/hospitalTime.js'

const DUE = { LATE: { label: 'Next dose is late', color: 'error' }, TODAY: { label: 'Next dose today', color: 'warning' } }

/** Vaccinations given here or copied from the patient's card, the latest first. */
function VaccinationsPanel({ vaccinations, ask }) {
  const today = hospitalDay()
  const add = () =>
    ask({
      title: 'Add a vaccination',
      fields: VACCINATION_FIELDS,
      initialValues: { givenOn: today, givenHere: true },
      change: (values) => ({ part: 'vaccinations', values }),
      submitLabel: 'Add vaccination',
    })
  const remove = ({ id, vaccine }) =>
    ask({ title: `Remove ${vaccine}?`, text: 'Only if it was written down by mistake.', fields: REASON_FIELDS, change: (values) => ({ part: `vaccinations/${id}/remove`, values }), submitLabel: 'Remove' })

  const dueChip = (day) => {
    if (!day || day > today) return null
    return <StatusChip status={day < today ? 'LATE' : 'TODAY'} meta={DUE} />
  }

  return (
    <Panel title="Vaccinations" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="None written down."
        items={vaccinations.map((row) => ({
          id: row.id,
          title: [row.vaccine, row.doseNo && `dose ${row.doseNo}`].filter(Boolean).join(', '),
          chip: dueChip(row.nextDueOn),
          lines: [
            [formatPastDay(row.givenOn), row.givenHere ? 'given here' : 'given elsewhere', row.site, row.batchNo && `batch ${row.batchNo}`].filter(Boolean).join(' · '),
            row.nextDueOn && `Next dose due ${formatPastDay(row.nextDueOn)}`,
            row.note,
          ],
          by: row.addedBy,
          action: <Button size="small" color="inherit" onClick={() => remove(row)}>Remove</Button>,
        }))}
      />
    </Panel>
  )
}

export default VaccinationsPanel
