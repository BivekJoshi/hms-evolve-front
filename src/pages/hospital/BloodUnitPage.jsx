import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { BACK_FIELDS, CLEAR_FIELDS, COMPONENTS, groupFields, LOOK_FIELDS, MATCH_RESULTS, PLACE_FIELDS, resultFields, toResults, UNIT_STATE, WHY_FIELDS } from '../../constants/blood.js'
import { bloodDonorPath, bloodRequestPath, bloodUnitPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { MATCH_STATE, matchState, sayBlood } from '../../helper/blood.js'
import { useBloodChange, useBloodSetup, useBloodUnit } from '../../hooks/useBlood.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMoment, formatPastDay, formatPastMoment } from '../../utils/hospitalTime.js'

const RESULT = { true: { label: 'Reactive', color: 'error' }, false: { label: 'Clear', color: 'success' } }
const GONE = ['USED', 'DISCARDED']

/** What still has to happen before anyone may be given this unit. */
function sayMissing({ hasList, missing, isGroupConfirmed }) {
  return [
    !isGroupConfirmed && 'the group measured a second time, with the same result',
    hasList && missing.length > 0 && `results for ${missing.map((test) => test.name).join(', ')}`,
    !hasList && 'somebody who vouches for it, as the hospital keeps no list of tests',
  ].filter(Boolean)
}

/** One unit from the donor to the patient: its tests, what stopped it, and who got it. */
function BloodUnitPage() {
  const { bloodUnitId } = useParams()
  const { data: unit, isPending, error } = useBloodUnit(bloodUnitId)
  const { data: setup } = useBloodSetup()
  const dialogs = useFormDialog({ change: useBloodChange() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { state, status, progress, donation, tests, allHolds, matches, sisters } = unit
  const isHere = !GONE.includes(status)
  const isTesting = status === 'TESTING' && !unit.blockedAt
  const missing = isTesting ? sayMissing(progress) : []
  // A result can still come when the unit is long cleared or used, and has to stop its sisters then.
  const asked = progress.missing.length ? progress.missing : (setup?.tests.filter((test) => test.isActive) ?? [])
  const hasSisters = sisters.some((sister) => sister.status === 'TESTING')
  const ask = (path, form) => {
    // The same measurement sent twice, because the first answer was lost, must not count as two.
    const requestKey = newRequestKey()
    dialogs.open('change', { ...form, toPayload: (values) => ({ path, requestKey, ...(form.toPayload ? form.toPayload(values) : values) }) })
  }
  const at = (part) => `units/${unit.id}/${part}`

  const addResults = () =>
    ask(at('results'), {
      title: 'Results of the tests',
      text: 'One reactive result blocks the unit for good, with everything else from the same donation.',
      fields: resultFields(asked, hasSisters),
      toPayload: toResults(asked),
      submitLabel: 'Save results',
    })
  const measure = () => ask(at('group'), { title: 'Measure the group again', text: 'Write down what you measured from the unit, not what stands on it.', fields: groupFields(hasSisters), submitLabel: 'Save' })
  const clear = () => ask(at('clear'), { title: 'Clear this unit', text: 'The hospital keeps no list of tests, so a person says that this unit is safe.', fields: CLEAR_FIELDS, submitLabel: 'Clear the unit' })
  const hold = () => ask(at('holds'), { title: 'Hold this unit back', text: 'Nobody can be given it until this is ended.', fields: WHY_FIELDS, submitLabel: 'Hold back' })
  const endHold = (row) => ask(at(`holds/${row.id}/end`), { title: 'No longer hold it back?', text: row.reason, fields: [{ name: 'note', label: 'Why it is all right', required: true, full: true }], submitLabel: 'End it' })
  const putBack = () => ask(at('back'), { title: 'Back to the stock', fields: BACK_FIELDS, submitLabel: 'Put back' })
  const move = () => ask(at('place'), { title: 'Where it is kept', fields: PLACE_FIELDS, initialValues: { place: unit.place }, submitLabel: 'Save' })
  const discard = () => ask(at('discard'), { title: `Throw away unit ${unit.unitNo}?`, text: 'It stays in the books with its history, and can’t come back.', fields: WHY_FIELDS, submitLabel: 'Throw away' })
  const look = (reaction) => ask(`reactions/${reaction.id}/look`, { title: 'What the reaction came from', text: reaction.signs, fields: LOOK_FIELDS, submitLabel: 'Save' })

  return (
    <>
      <RecordHeader
        name={`Unit ${unit.unitNo}`}
        status={<StatusChip status={state} meta={UNIT_STATE} />}
        facts={[
          ['Blood group', `${unit.bloodGroup}${progress.isGroupConfirmed ? '' : ' (measured once)'}`],
          ['Component', COMPONENTS[unit.component]],
          ['Volume', `${unit.volumeMl} ml`],
          ['Expires', formatPastMoment(unit.expiresAt)],
          ['Collected', unit.collectedOn && formatPastDay(unit.collectedOn)],
          ['Where', unit.place],
          ['Comes from', donation ? <Link component={RouterLink} to={bloodDonorPath(donation.donor.id)}>{donation.donor.name}, donor {donation.donor.donorNo}</Link> : `${unit.source}, ${unit.sourceNo}`],
          ['Added by', `${unit.addedBy}, ${formatMoment(unit.createdAt)}`],
        ]}
        action={isHere && status !== 'ISSUED' && <Button variant="outlined" color="inherit" onClick={move}>Move</Button>}
      />
      <Columns
        side={
          <>
            <Panel title="Tests and group">
              <EntryList
                empty="Nothing measured yet."
                items={tests.map((test) => ({
                  id: test.id,
                  title: test.bloodGroup ? `Group ${test.bloodGroup}` : test.name,
                  chip: test.isReactive === null ? null : <StatusChip status={String(test.isReactive)} meta={RESULT} />,
                  lines: [test.note],
                  by: `${test.doneBy}, ${formatMoment(test.createdAt)}`,
                }))}
              />
            </Panel>
            {sisters.length > 0 && (
              <Panel title="From the same donation">
                <EntryList items={sisters.map((sister) => ({ id: sister.id, title: <Link component={RouterLink} to={bloodUnitPath(sister.id)}>Unit {sister.unitNo}, {sayBlood(sister)}</Link>, chip: <StatusChip status={sister.state} meta={UNIT_STATE} /> }))} />
              </Panel>
            )}
          </>
        }
      >
        {unit.blockedAt && <Alert severity="error">Blocked for good: {unit.blockReason}</Alert>}
        {state === 'EXPIRED' && <Alert severity="error">This unit has expired. It can only be thrown away.</Alert>}
        {missing.length > 0 && <Alert severity="info">Still needed before anyone can be given it: {missing.join('; ')}.</Alert>}
        {unit.closeReason && <Alert severity="info">Thrown away by {unit.closedBy}: {unit.closeReason}</Alert>}
        {status !== 'DISCARDED' && (
          <ActionRow>
            {asked.length > 0 && <Button variant={isTesting && progress.missing.length > 0 ? 'contained' : 'outlined'} color={isTesting ? 'primary' : 'inherit'} onClick={addResults}>{isTesting ? 'Add results' : 'Another result'}</Button>}
            {isHere && !unit.blockedAt && status !== 'ISSUED' && <Button variant={isTesting && !progress.isGroupConfirmed ? 'contained' : 'outlined'} onClick={measure}>Measure the group</Button>}
            {isTesting && !progress.hasList && progress.isGroupConfirmed && <Button variant="contained" onClick={clear}>Clear the unit</Button>}
            {status === 'RETURNED' && !unit.blockedAt && <Button variant="contained" onClick={putBack}>Back to the stock</Button>}
            {isHere && !unit.blockedAt && <Button variant="outlined" color="inherit" onClick={hold}>Hold back</Button>}
            {isHere && status !== 'ISSUED' && <Button color="error" onClick={discard}>Throw away</Button>}
          </ActionRow>
        )}
        {allHolds.length > 0 && (
          <Panel title="Held back">
            <EntryList
              items={allHolds.map((row) => ({
                id: row.id,
                title: row.reason,
                isPast: Boolean(row.endedAt),
                lines: [row.endedAt && `Ended ${formatMoment(row.endedAt)} by ${row.endedBy}: ${row.endNote}`],
                by: `${row.setBy}, ${formatMoment(row.createdAt)}`,
                action: !row.endedAt && !row.reactionId && isHere && <Button size="small" onClick={() => endHold(row)}>End it</Button>,
              }))}
            />
          </Panel>
        )}
        <Panel title="Patients" note="Everyone this unit was matched with, kept for or given to">
          <EntryList
            empty="Nobody yet."
            items={matches.map((match) => {
              const matchedAs = matchState(match)
              const reaction = match.transfusion?.reaction
              return {
                id: match.id,
                title: <Link component={RouterLink} to={bloodRequestPath(match.requestId)}>{match.patient.name}, patient {match.patient.patientNo}</Link>,
                chip: <StatusChip status={matchedAs} meta={MATCH_STATE} />,
                isPast: matchedAs === 'ENDED' || matchedAs === 'NO_MATCH',
                lines: [
                  `${MATCH_RESULTS[match.result]}, ${match.matchedBy}, ${formatMoment(match.createdAt)}`,
                  match.issuedAt && `Given out to ${match.issuedTo}, ${formatMoment(match.issuedAt)}`,
                  match.transfusion && `Started ${formatMoment(match.transfusion.startedAt)}`,
                  match.endReason,
                  reaction && `Reaction, ${formatMoment(reaction.createdAt)}, ${reaction.reportedBy}: ${reaction.signs}${reaction.done ? `. Done: ${reaction.done}` : ''}`,
                  reaction?.finding && `Found: ${reaction.finding}`,
                ],
                action: reaction && !reaction.lookedAtAt && <Button size="small" variant="contained" onClick={() => look(reaction)}>Write what was found</Button>,
              }
            })}
          />
        </Panel>
        {unit.clearedAt && <Panel title="Cleared"><EntryList items={[{ id: 1, title: unit.clearNote ?? 'Every test on the list was clear, and the group confirmed', by: `${unit.clearedBy}, ${formatMoment(unit.clearedAt)}` }]} /></Panel>}
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default BloodUnitPage
