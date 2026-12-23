import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import EntryList from './EntryList.jsx'
import Section from './Section.jsx'
import AnywayButton from '../blood/AnywayButton.jsx'
import ReactionsAlert from '../blood/ReactionsAlert.jsx'
import TakeAtOnceDialog from '../blood/TakeAtOnceDialog.jsx'
import Columns from '../common/Columns.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import PatientPhoto from '../common/PatientPhoto.jsx'
import StatusChip from '../common/StatusChip.jsx'
import {
  ASK_FIELDS,
  COMPONENTS,
  DECIDE_FIELDS,
  DECISIONS,
  DURING_FIELDS,
  END_FIELDS,
  GROUP_STATE,
  MATCH_RESULTS,
  NEEDS_CROSSMATCH,
  REACTION_FIELDS,
  REQUEST_STATUS,
  startFields,
  toStart,
  URGENCY,
  WHY_FIELDS,
} from '../../constants/blood.js'
import { describeVitals } from '../../constants/visit.js'
import { newRequestKey } from '../../helper/billMath.js'
import { MATCH_STATE, matchState, sayBlood, unitTrouble } from '../../helper/blood.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment, formatPastDay } from '../../utils/hospitalTime.js'

/** Whom it is for, to hold against the wristband. The numbers are not shown: they are read off the wristband and the bag. */
function RightPatient({ patient, unit }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, mb: 2, borderRadius: '8px', bgcolor: tokens.wash }}>
      <PatientPhoto patient={patient} size={72} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="textSecondary">Check together that this is</Typography>
        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', overflowWrap: 'anywhere' }}>{patient.name}</Typography>
        <Typography variant="body2">{[patient.dateOfBirth && `Born ${formatPastDay(patient.dateOfBirth)}`, `the bag says ${sayBlood(unit)}`].filter(Boolean).join(', ')}</Typography>
      </Box>
    </Box>
  )
}

/** The lines about one unit: how it was matched, who gave it, the readings while it ran, and a reaction. */
function linesOf({ result, warning, createdAt, validUntil, issuedAt, issuedTo, endReason, transfusion }) {
  const isWaiting = !transfusion && !endReason
  return [
    `${MATCH_RESULTS[result]}, ${formatMoment(createdAt)}`,
    warning,
    isWaiting && validUntil && `The crossmatch holds until ${formatMoment(validUntil)}`,
    issuedAt && `Given out to ${issuedTo}, ${formatMoment(issuedAt)}`,
    endReason,
    transfusion && `Started ${formatMoment(transfusion.startedAt)} by ${transfusion.startedBy}, checked by ${transfusion.checkedBy}`,
    ...(transfusion?.readings ?? []).toReversed().map((reading) => `${formatMoment(reading.createdAt)}: ${describeVitals(reading).map(([, text]) => text).join(', ')}`),
    transfusion?.endedAt && `Ended ${formatMoment(transfusion.endedAt)} by ${transfusion.endedBy}${transfusion.volumeMl === null ? '' : `, ${transfusion.volumeMl} ml given`}${transfusion.endNote ? `. ${transfusion.endNote}` : ''}`,
    transfusion?.reaction && `Reaction, ${formatMoment(transfusion.reaction.createdAt)}, ${transfusion.reaction.reportedBy}: ${transfusion.reaction.signs}${transfusion.reaction.done ? `. Done: ${transfusion.reaction.done}` : ''}`,
    transfusion?.reaction?.finding && `The laboratory found: ${transfusion.reaction.finding}`,
  ]
}

/** Blood for this patient: what was asked for, giving it at the bedside, and everything given before. */
function BloodSection({ record }) {
  const { patient } = record
  const { can } = useAuth()
  const query = useSection(patient.id, 'blood')
  const { ask, dialogs } = useSectionForms(patient.id, 'blood')
  const [atOnce, setAtOnce] = useState(null) // the request a doctor takes a unit for without a crossmatch
  const canAsk = can('blood:ask') && !patient.diedAt

  const askForBlood = () => {
    const requestKey = newRequestKey()
    ask({
      title: `Blood for ${patient.name}`,
      text: 'The blood bank is told at once.',
      fields: ASK_FIELDS,
      initialValues: { units: 1, urgency: 'ROUTINE' },
      change: (values) => ({ part: 'blood/requests', values: { ...values, requestKey } }),
      submitLabel: 'Ask for blood',
      errorAction: (error, sendAgain) => <AnywayButton error={error} sendAgain={sendAgain} labels={{ ALREADY_ASKED: 'Ask for more' }} />,
    })
  }
  const cancel = ({ id }) => ask({ title: 'Cancel this request?', text: 'Units kept for it go back to the stock.', fields: WHY_FIELDS, change: (values) => ({ part: `blood/requests/${id}/cancel`, values }), submitLabel: 'Cancel request' })
  const decide = ({ id, component, decisions }) => {
    const [kind, reason] = DECIDE_FIELDS
    const options = kind.options.filter(({ value }) => !decisions.some((decision) => decision.kind === value) && (value !== 'RH_POSITIVE' || NEEDS_CROSSMATCH.includes(component)))
    ask({
      title: 'Take on a risk',
      text: 'It counts for this request only and stays written down with your name. The blood bank is told.',
      fields: [{ ...kind, options }, reason],
      change: (values) => ({ part: `blood/requests/${id}/decisions`, values }),
      submitLabel: 'Decide',
    })
  }

  const start = (match, checkers) =>
    ask({
      title: 'Start this blood',
      top: <RightPatient patient={patient} unit={match.unit} />,
      text: 'Read both numbers off the wristband and the bag, not off a screen.',
      fields: startFields(checkers),
      change: (values) => ({ part: `blood/units/${match.id}/start`, values: toStart(values) }),
      submitLabel: 'Start',
      errorAction: (error, sendAgain) => <AnywayButton error={error} sendAgain={sendAgain} labels={{ REACTION_OPEN: 'Start all the same' }} />,
    })
  const during = ({ id, unit }) => ask({ title: `Readings with unit ${unit.unitNo}`, fields: DURING_FIELDS, change: (values) => ({ part: `blood/units/${id}/readings`, values }), submitLabel: 'Save readings' })
  const end = ({ id, unit }) => ask({ title: `Unit ${unit.unitNo} is finished`, fields: END_FIELDS, initialValues: { volumeMl: unit.volumeMl }, change: (values) => ({ part: `blood/units/${id}/end`, values }), submitLabel: 'End' })
  const react = ({ id, unit, transfusion }) =>
    ask({
      title: `A reaction to unit ${unit.unitNo}`,
      text: transfusion.endedAt ? 'The laboratory and the doctor are told at once.' : 'Stop the blood first. The laboratory and the doctor are told at once, and everything with the same blood in it is held back.',
      fields: transfusion.endedAt ? REACTION_FIELDS.filter((field) => field.name !== 'volumeMl') : REACTION_FIELDS,
      change: (values) => ({ part: `blood/units/${id}/reaction`, values }),
      submitLabel: 'Report reaction',
    })

  const actionsOf = (match, checkers, isOpen) => {
    const state = matchState(match)
    return (
      <>
        {state === 'ISSUED' && !patient.diedAt && isOpen && !unitTrouble(match) && <Button size="small" variant="contained" onClick={() => start(match, checkers)}>Start</Button>}
        {state === 'RUNNING' && <Button size="small" variant="outlined" onClick={() => during(match)}>Readings</Button>}
        {state === 'RUNNING' && <Button size="small" variant="outlined" onClick={() => end(match)}>End</Button>}
        {['RUNNING', 'GIVEN'].includes(state) && <Button size="small" color="error" onClick={() => react(match)}>Reaction</Button>}
      </>
    )
  }

  return (
    <Section query={query}>
      {({ state, group, said, samples, reactions, checkers, total, requests }) => (
        <>
          <Columns
            side={
              <Panel title="Blood group">
                <Typography component="div" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  {group && <strong>{group}</strong>}
                  <StatusChip status={state} meta={GROUP_STATE} />
                </Typography>
                {!group && said && <Typography variant="body2" sx={{ mb: 1.5 }}>Somebody wrote down {said}, but it is not confirmed. It is not used to choose blood.</Typography>}
                <EntryList
                  empty="No sample was tested here."
                  items={samples.map((sample) => ({
                    id: sample.id,
                    title: `${sample.bloodGroup}, tube ${sample.label}`,
                    isPast: Boolean(sample.cancelledAt),
                    lines: [`Taken ${formatMoment(sample.takenAt)} by ${sample.takenBy}`, sample.cancelledAt && `Cancelled: ${sample.cancelReason}`],
                    by: `Tested by ${sample.testedBy}`,
                  }))}
                />
              </Panel>
            }
          >
            <ReactionsAlert reactions={reactions} />
            {requests.length === 0 && (
              <Panel title="Blood" action={canAsk && <Button size="small" variant="contained" onClick={askForBlood}>Ask for blood</Button>}>
                <Typography color="textSecondary">Nobody has asked for blood for this patient.</Typography>
              </Panel>
            )}
            {requests.map((request, index) => {
              const isOpen = request.status === 'OPEN'
              const left = request.units - request.kept - request.issued - request.given
              return (
                <Panel
                  key={request.id}
                  title={`${request.units} × ${COMPONENTS[request.component]}`}
                  note={`${request.requestedBy}, ${formatMoment(request.createdAt)}: ${request.reason}`}
                  action={index === 0 && canAsk && <Button size="small" variant="contained" onClick={askForBlood}>Ask for blood</Button>}
                >
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <StatusChip status={request.status} meta={REQUEST_STATUS} />
                    {request.urgency !== 'ROUTINE' && <StatusChip status={request.urgency} meta={URGENCY} />}
                    <Typography variant="body2" color="textSecondary">{request.kept} kept, {request.issued} given out, {request.given} given</Typography>
                  </Box>
                  {request.closeReason && <Typography variant="body2" sx={{ mb: 1.5 }}>Cancelled by {request.closedBy}: {request.closeReason}</Typography>}
                  {request.decisions.map((decision) => (
                    <Alert key={decision.id} severity="warning" sx={{ mb: 1.5 }}>{DECISIONS[decision.kind]}: {decision.reason} ({decision.decidedBy}, {formatMoment(decision.createdAt)})</Alert>
                  ))}
                  <EntryList
                    empty="No unit is kept yet."
                    items={request.matches.map((match) => {
                      const matchedAs = matchState(match)
                      const trouble = unitTrouble(match)
                      return {
                        id: match.id,
                        title: `Unit ${match.unit.unitNo}, ${sayBlood(match.unit)}`,
                        chip: <StatusChip status={matchedAs} meta={MATCH_STATE} />,
                        isPast: matchedAs === 'ENDED' || matchedAs === 'NO_MATCH',
                        lines: linesOf(match),
                        action: actionsOf(match, checkers, isOpen),
                        children: trouble && <Alert severity="error" sx={{ mt: 1 }}>{trouble}</Alert>,
                      }
                    })}
                  />
                  {isOpen && canAsk && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
                      {left > 0 && <Button size="small" color="error" variant="outlined" onClick={() => setAtOnce(request)}>Emergency: take without a crossmatch</Button>}
                      {left > 0 && <Button size="small" color="inherit" onClick={() => decide(request)} disabled={request.decisions.length === (NEEDS_CROSSMATCH.includes(request.component) ? 2 : 1)}>Take on a risk</Button>}
                      <Button size="small" color="inherit" onClick={() => cancel(request)}>Cancel request</Button>
                    </Box>
                  )}
                </Panel>
              )
            })}
            {total > requests.length && <Typography variant="body2" color="textSecondary">The latest {requests.length} of {total} requests.</Typography>}
          </Columns>
          <FormDialogs {...dialogs} />
          {atOnce && (
            <TakeAtOnceDialog
              patient={patient}
              request={atOnce}
              onClose={() => setAtOnce(null)}
              onSaved={(answer) => {
                setAtOnce(null)
                dialogs.setNotice(answer.message)
              }}
            />
          )}
        </>
      )}
    </Section>
  )
}

export default BloodSection
