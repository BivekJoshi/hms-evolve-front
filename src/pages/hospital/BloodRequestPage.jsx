import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AnywayButton from '../../components/blood/AnywayButton.jsx'
import ReactionsAlert from '../../components/blood/ReactionsAlert.jsx'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { COMPONENTS, DECISIONS, FIT, GROUP_STATE, ISSUE_FIELDS, MATCH_RESULTS, matchFields, REQUEST_STATUS, SAMPLE_FIELDS, URGENCY, WHY_FIELDS } from '../../constants/blood.js'
import { bloodUnitPath } from '../../constants/routes.js'
import { MATCH_STATE, matchState, sayBlood, unitTrouble } from '../../helper/blood.js'
import { useBloodChange, useBloodRequest } from '../../hooks/useBlood.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { describeAge, formatMoment, formatPastDay, formatPastMoment, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const GOES_ON = { NOT_BEST_GROUP: 'Yes, all the same' }

/** What the laboratory has to know about the patient's group before it may keep anything. */
function GroupNote({ group }) {
  const text = {
    NONE: 'The patient’s group has not been measured. Units can only be kept once two samples agree.',
    ONCE: 'The group was measured from one sample only. A second one, taken at another time, has to agree.',
    CONFLICT: 'Two samples of this patient disagree. Find out which tube was mixed up, cancel it, and take a new one.',
  }[group.state]
  return text ? <Alert severity={group.state === 'CONFLICT' ? 'error' : 'warning'}>{text}</Alert> : null
}

/** One request, as the laboratory works on it: the patient's group, the units that would do, and what became of each. */
function BloodRequestPage() {
  const { bloodRequestId } = useParams()
  const { data: request, isPending, error } = useBloodRequest(bloodRequestId)
  const dialogs = useFormDialog({ change: useBloodChange() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, group, stay, matches, decisions, samples, fitting, component } = request
  const isOpen = request.status === 'OPEN'
  const isAllowedAtOnce = decisions.some((decision) => decision.kind === 'NO_CROSSMATCH')
  const left = request.units - matches.filter((match) => !match.endedAt).length
  const ask = (path, form) => dialogs.open('change', { fields: [], ...form, toPayload: (values) => ({ path, ...(form.toPayload ? form.toPayload(values) : values) }) })
  const askAnyway = (failure, sendAgain) => <AnywayButton error={failure} sendAgain={sendAgain} labels={GOES_ON} />

  const match = (unit) =>
    ask(`requests/${request.id}/matches`, {
      title: `Unit ${unit.unitNo}, ${sayBlood(unit)}`,
      text: `For ${patient.name}, patient ${patient.patientNo}${group.group ? `, ${group.group}` : ''}. If it fits, the unit is kept for this patient.`,
      fields: matchFields(component),
      toPayload: (values) => ({ unitId: unit.id, ...values }),
      submitLabel: 'Save',
      errorAction: askAnyway,
    })
  const release = (unit) =>
    ask(`requests/${request.id}/release`, {
      title: `Give out unit ${unit.unitNo} without a crossmatch`,
      text: `${sayBlood(unit)} for ${patient.name}, patient ${patient.patientNo}. A doctor has decided this as an emergency.`,
      fields: ISSUE_FIELDS,
      toPayload: (values) => ({ unitId: unit.id, ...values }),
      submitLabel: 'Give out',
      errorAction: askAnyway,
    })
  const issue = ({ id, unit }) => ask(`matches/${id}/issue`, { title: `Give out unit ${unit.unitNo}`, text: `${sayBlood(unit)} for ${patient.name}, patient ${patient.patientNo}. Compare the bag with this once more.`, fields: ISSUE_FIELDS, submitLabel: 'Give out' })
  const letGo = ({ id, unit }) => ask(`matches/${id}/let-go`, { title: `No longer keep unit ${unit.unitNo}?`, text: 'It goes back to the stock.', fields: WHY_FIELDS, submitLabel: 'Put back' })
  const takeBack = ({ id, unit }) => ask(`matches/${id}/return`, { title: `Unit ${unit.unitNo} came back`, text: 'Nobody can be given it until somebody has looked at how it was kept. The price comes off the account of the stay; if it was to be paid at the desk, or is paid already, they are told.', fields: WHY_FIELDS, submitLabel: 'It came back' })
  const cancel = () => ask(`requests/${request.id}/cancel`, { title: 'Cancel this request?', text: 'Units kept for it go back to the stock. The doctor is told.', fields: WHY_FIELDS, submitLabel: 'Cancel request' })
  const addSample = () =>
    ask('samples', {
      title: `A sample of ${patient.name}`,
      text: 'Write down only what you measured yourself from this tube.',
      fields: SAMPLE_FIELDS.filter((field) => field.name !== 'patientNo'),
      initialValues: { takenAt: toLocalInput() },
      toPayload: (values) => ({ patientId: patient.id, ...values, takenAt: toMoment(values.takenAt) }),
      submitLabel: 'Save sample',
    })

  const fittingColumns = [
    { label: 'Unit', nowrap: true, render: (unit) => <><Link component={RouterLink} to={bloodUnitPath(unit.id)} sx={{ fontWeight: 600 }}>No. {unit.unitNo}</Link><Typography variant="body2" color="textSecondary">{unit.place}</Typography></> },
    { label: 'What', render: (unit) => sayBlood(unit) },
    { label: 'Expires', nowrap: true, render: (unit) => formatPastDay(unit.expiresAt) },
    { label: 'For this patient', render: (unit) => <><StatusChip status={unit.fit} meta={FIT} />{unit.reason && <Typography variant="body2" color="textSecondary">{unit.reason}</Typography>}</> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (unit) => (
        <>
          {group.group && <Button size="small" onClick={() => match(unit)}>Crossmatch</Button>}
          {isAllowedAtOnce && <Button size="small" color="error" onClick={() => release(unit)}>Give out at once</Button>}
        </>
      ),
    },
  ]

  return (
    <>
      <RecordHeader
        name={patient.name}
        status={<><StatusChip status={request.status} meta={REQUEST_STATUS} /><StatusChip status={request.urgency} meta={URGENCY} /></>}
        facts={[
          ['Patient number', patient.patientNo],
          ['Born', patient.dateOfBirth && formatPastDay(patient.dateOfBirth)],
          ['Age', describeAge(patient)],
          ['Where', stay && `${stay.wardName}, bed ${stay.bedName}`],
          ['Asked for', `${request.units} × ${COMPONENTS[component]}`],
          ['Asked by', `${request.requestedBy}, ${formatMoment(request.createdAt)}`],
          ['Why', request.reason],
          ['Died', patient.diedAt && formatPastMoment(patient.diedAt)],
        ]}
        action={isOpen && <Button color="inherit" onClick={cancel}>Cancel request</Button>}
      />
      <Columns
        side={
          <>
            <Panel title="Blood group" action={<Button size="small" variant="outlined" onClick={addSample}>Add a sample</Button>}>
              <Typography sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                {group.group && <strong>{group.group}</strong>}
                <StatusChip status={group.state} meta={GROUP_STATE} />
              </Typography>
              <EntryList
                empty="No sample was tested."
                items={samples.map((sample) => ({
                  id: sample.id,
                  title: `${sample.bloodGroup}, tube ${sample.label}`,
                  isPast: Boolean(sample.cancelledAt),
                  lines: [`Taken ${formatMoment(sample.takenAt)} by ${sample.takenBy}`, sample.cancelledAt && `Cancelled: ${sample.cancelReason}`, sample.note],
                  by: `Tested by ${sample.testedBy}`,
                }))}
              />
            </Panel>
            {decisions.length > 0 && (
              <Panel title="Decided by a doctor">
                <EntryList items={decisions.map((decision) => ({ id: decision.id, title: DECISIONS[decision.kind], lines: [decision.reason], by: `${decision.decidedBy}, ${formatMoment(decision.createdAt)}` }))} />
              </Panel>
            )}
          </>
        }
      >
        <ReactionsAlert reactions={request.reactions} />
        {isOpen && <GroupNote group={group} />}
        {request.closeReason && <Alert severity="info">Cancelled by {request.closedBy}: {request.closeReason}</Alert>}
        <Panel title="Units for this patient" note={`${request.kept} kept, ${request.issued} given out, ${request.given} of ${request.units} given`}>
          <EntryList
            empty="None yet."
            items={matches.map((row) => {
              const state = matchState(row)
              const trouble = unitTrouble(row)
              return {
                id: row.id,
                title: <Link component={RouterLink} to={bloodUnitPath(row.unit.id)}>Unit {row.unit.unitNo}, {sayBlood(row.unit)}</Link>,
                chip: <StatusChip status={state} meta={MATCH_STATE} />,
                isPast: state === 'ENDED' || state === 'NO_MATCH',
                lines: [
                  `${MATCH_RESULTS[row.result]}, ${row.matchedBy}, ${formatMoment(row.createdAt)}`,
                  row.warning,
                  state === 'KEPT' && row.validUntil && `The crossmatch holds until ${formatMoment(row.validUntil)}`,
                  row.issuedAt && `Given out to ${row.issuedTo}, ${formatMoment(row.issuedAt)}, by ${row.issuedBy}`,
                  row.transfusion && `Started ${formatMoment(row.transfusion.startedAt)} by ${row.transfusion.startedBy}, checked by ${row.transfusion.checkedBy}`,
                  row.transfusion?.reaction && `Reaction: ${row.transfusion.reaction.signs}`,
                  row.endReason,
                  row.note,
                ],
                action: (
                  <>
                    {isOpen && state === 'KEPT' && !trouble && <Button size="small" variant="contained" onClick={() => issue(row)}>Give out</Button>}
                    {state === 'KEPT' && <Button size="small" color="inherit" onClick={() => letGo(row)}>Put back</Button>}
                    {state === 'ISSUED' && <Button size="small" color="inherit" onClick={() => takeBack(row)}>It came back</Button>}
                  </>
                ),
                children: trouble && <Alert severity="error" sx={{ mt: 1 }}>{trouble}</Alert>,
              }
            })}
          />
        </Panel>
        {isOpen && left <= 0 && <Alert severity="info">As many units as were asked for are kept or given out.</Alert>}
        {isOpen && left > 0 && (
          <>
            <Typography variant="h3" component="h2">In stock for this patient</Typography>
            <DataTable
              query={{ data: fitting }}
              columns={fittingColumns}
              empty={`No ${COMPONENTS[component].toLowerCase()} in stock that this patient can have.`}
            />
            {!group.group && !isAllowedAtOnce && (
              <ActionRow><Typography variant="body2" color="textSecondary">If it can’t wait for two samples, a doctor decides on the patient’s page that blood is given without a crossmatch.</Typography></ActionRow>
            )}
          </>
        )}
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default BloodRequestPage
