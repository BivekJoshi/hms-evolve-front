import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import EntryList from '../record/EntryList.jsx'
import { COUNT_KINDS, COUNT_PHASES, countFields, countPayload, expectedNow } from '../../constants/theatre.js'
import { newRequestKey } from '../../helper/billMath.js'
import { tokens } from '../../theme/tokens.js'
import { formatTime } from '../../utils/hospitalTime.js'

const AGREES = { true: { label: 'All there', color: 'success' }, false: { label: 'Something is missing', color: 'error' } }

/** What was found of what there should be, kind by kind. */
function Amounts({ count }) {
  return (
    <Box component="dl" sx={{ m: 0, mt: 0.75, display: 'flex', flexWrap: 'wrap', columnGap: 3.5, rowGap: 1 }}>
      {count.items.map(({ kind, expected, counted }) => (
        <div key={kind}>
          <Typography component="dt" variant="body2" color="textSecondary">{COUNT_KINDS[kind]}</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 700, color: expected === counted ? undefined : tokens.brick }}>
            {count.phase === 'FIRST' ? counted : `${counted} of ${expected}`}
          </Typography>
        </div>
      ))}
    </Box>
  )
}

/** Swabs, needles and instruments, counted by two people. `colleagues` are those to count with; without them it is only read. */
function CountsPanel({ surgery, colleagues, dialogs }) {
  const { counts, begunAt, status } = surgery
  const last = counts.at(-1)
  const isFirst = !last || !begunAt
  const isOpen = status === 'PLANNED' || status === 'IN_THEATRE'
  if (!counts.length && !isOpen) return null

  const write = () => {
    const requestKey = newRequestKey()
    dialogs.open('count', {
      title: isFirst ? COUNT_PHASES.FIRST : 'Count again',
      text: isFirst ? 'What lies ready before the first cut. Leave blank what isn’t used.' : 'If more was opened since the last count, raise what there should be.',
      fields: countFields(isFirst, colleagues),
      initialValues: { phase: 'FINAL', ...expectedNow(last), ...(last && { countedWithId: colleagues.find(({ name }) => name === last.countedWith)?.id }) },
      toPayload: (values) => ({ id: surgery.id, requestKey, ...countPayload(values) }),
      submitLabel: 'Save count',
    })
  }

  return (
    <Panel
      title="Counts"
      note={counts.length ? undefined : 'Swabs, needles and instruments'}
      action={isOpen && colleagues && <Button size="small" variant={status === 'IN_THEATRE' ? 'contained' : 'text'} onClick={write}>{isFirst && !last ? 'First count' : 'Count again'}</Button>}
    >
      <EntryList
        empty={begunAt ? 'Nothing was counted before the operation began.' : 'Not counted yet.'}
        items={counts.map((count) => ({
          id: count.id,
          title: COUNT_PHASES[count.phase],
          chip: count.phase !== 'FIRST' && <StatusChip status={String(count.agrees)} meta={AGREES} />,
          lines: [count.note],
          by: `${count.countedBy} with ${count.countedWith}, ${formatTime(count.createdAt)}`,
          children: <Amounts count={count} />,
        }))}
      />
    </Panel>
  )
}

export default CountsPanel
