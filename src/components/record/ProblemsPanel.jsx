import Button from '@mui/material/Button'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import { CLOSE_PROBLEM_FIELDS, COMMON_PROBLEMS, PROBLEM_FIELDS } from '../../constants/record.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** The patient's long-term illnesses, with those that are over below. Doctors only. */
function ProblemsPanel({ problems, ask }) {
  const add = () =>
    ask({
      title: 'Add a problem',
      fields: PROBLEM_FIELDS,
      change: (values) => ({ part: 'problems', values: { ...values, code: values.code.trim() || (COMMON_PROBLEMS[values.name.trim()] ?? '') } }),
      submitLabel: 'Add problem',
    })
  const close = ({ id, name }) =>
    ask({ title: `Take ${name} off the list?`, fields: CLOSE_PROBLEM_FIELDS, change: (values) => ({ part: `problems/${id}/close`, values }), submitLabel: 'Take off' })

  return (
    <Panel title="Problems" note="Long-term illnesses every doctor should know" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="None written down."
        items={problems.map((problem) => ({
          id: problem.id,
          title: [problem.name, problem.code && `(${problem.code})`].filter(Boolean).join(' '),
          isPast: Boolean(problem.closedAt),
          lines: [problem.note, problem.closedAt && `Over since ${formatPastDay(problem.closedAt)}${problem.closedNote ? `: ${problem.closedNote}` : ''}`],
          by: [problem.since && `Since ${formatPastDay(problem.since)}`, `${problem.addedBy}, ${formatPastDay(problem.createdAt)}`].filter(Boolean).join(' · '),
          action: !problem.closedAt && <Button size="small" color="inherit" onClick={() => close(problem)}>Take off</Button>,
        }))}
      />
    </Panel>
  )
}

export default ProblemsPanel
