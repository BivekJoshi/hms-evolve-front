import Button from '@mui/material/Button'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { CONSENT_FIELDS, CONSENT_KINDS } from '../../constants/record.js'
import { formatPastDay, hospitalDay } from '../../utils/hospitalTime.js'

const STATE = {
  GIVEN: { label: 'Agreed', color: 'success' },
  REFUSED: { label: 'Refused', color: 'error' },
  ENDED: { label: 'Ended', color: 'default' },
  TAKEN_BACK: { label: 'Taken back', color: 'error' },
}

function stateOf({ isGiven, withdrawnAt, untilDay }) {
  if (withdrawnAt) return 'TAKEN_BACK'
  if (!isGiven) return 'REFUSED'
  return untilDay && untilDay < hospitalDay() ? 'ENDED' : 'GIVEN'
}

/** What the patient, or someone for them, agreed to or refused. `onPrint` puts one on paper, to be signed. */
function ConsentsPanel({ consents, ask, onPrint }) {
  const add = () =>
    ask({
      title: 'Write down an answer',
      fields: CONSENT_FIELDS,
      initialValues: { answer: 'YES', decidedBy: 'PATIENT' },
      change: ({ answer, decidedBy, ...values }) => ({ part: 'consents', values: { ...values, isGiven: answer === 'YES', byPatient: decidedBy === 'PATIENT' } }),
      submitLabel: 'Save answer',
    })
  const takeBack = ({ id, detail }) =>
    ask({
      title: 'Has the patient changed their mind?',
      text: detail,
      fields: [{ name: 'reason', label: 'Reason', full: true }],
      change: (values) => ({ part: `consents/${id}/withdraw`, values }),
      submitLabel: 'Take consent back',
    })

  return (
    <Panel title="Consents" note="Print it, have it signed, and add the scan to the papers" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="None written down."
        items={consents.map((consent) => {
          const state = stateOf(consent)
          return {
            id: consent.id,
            title: CONSENT_KINDS[consent.kind],
            chip: <StatusChip status={state} meta={STATE} />,
            isPast: state === 'ENDED' || state === 'TAKEN_BACK',
            lines: [consent.detail, consent.withdrawnAt && `Taken back ${formatPastDay(consent.withdrawnAt)}${consent.withdrawReason ? `: ${consent.withdrawReason}` : ''} (${consent.withdrawnBy})`],
            by: [
              `By ${consent.givenBy}${consent.relation ? ` (${consent.relation})` : ''}, ${formatPastDay(consent.createdAt)}`,
              consent.untilDay && `until ${formatPastDay(consent.untilDay)}`,
              `written by ${consent.takenBy}`,
            ].filter(Boolean).join(' · '),
            action: (
              <>
                {!consent.withdrawnAt && <Button size="small" color="inherit" onClick={() => onPrint(consent)}>Print</Button>}
                {state === 'GIVEN' && <Button size="small" color="inherit" onClick={() => takeBack(consent)}>Take back</Button>}
              </>
            ),
          }
        })}
      />
    </Panel>
  )
}

export default ConsentsPanel
