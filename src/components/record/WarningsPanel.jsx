import Button from '@mui/material/Button'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import { WARNING_FIELDS, WARNING_KINDS } from '../../constants/record.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** Warnings that count now. Everyone who treats the patient sees them first. */
function WarningsPanel({ warnings, ask }) {
  const add = () =>
    ask({ title: 'Add a warning', fields: WARNING_FIELDS, change: (values) => ({ part: 'warnings', values }), submitLabel: 'Add warning' })
  const end = (warning) =>
    ask({
      title: 'End this warning?',
      text: warning.detail,
      change: () => ({ part: `warnings/${warning.id}/end` }),
      submitLabel: 'End warning',
    })

  return (
    <Panel title="Warnings" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="None."
        items={warnings.map((warning) => ({
          id: warning.id,
          title: WARNING_KINDS[warning.kind],
          lines: [warning.detail],
          by: [warning.addedBy, warning.untilDay ? `until ${formatPastDay(warning.untilDay)}` : `since ${formatPastDay(warning.createdAt)}`].join(', '),
          action: <Button size="small" color="inherit" onClick={() => end(warning)}>End</Button>,
        }))}
      />
    </Panel>
  )
}

export default WarningsPanel
