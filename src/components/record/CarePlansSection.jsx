import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import EntryList from './EntryList.jsx'
import Section from './Section.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { END_PLAN_FIELDS, HOLD_PLAN_FIELDS, PLAN_ENTRIES, PLAN_FIELDS, PLAN_PROGRESS, PLAN_STATES, planStateOf, RESUME_PLAN_FIELDS, REVIEW_PLAN_FIELDS } from '../../constants/wardChart.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'
import { formatPastDay, formatPastMoment, hospitalDay } from '../../utils/hospitalTime.js'

/** One plan with everything that was found since, and what can be done about it. */
function Plan({ plan, today, ask }) {
  const { id, problem, goal, actions, reviewOn, heldSince, endedAt, entries } = plan
  const write = (kind, title, fields, submitLabel) => ask({ title, text: problem, fields, change: (values) => ({ part: `care-plans/${id}/entries`, values: { ...values, kind } }), submitLabel })
  const end = () => ask({ title: 'End this plan?', text: problem, fields: END_PLAN_FIELDS, change: (values) => ({ part: `care-plans/${id}/end`, values }), submitLabel: 'End plan' })

  return (
    <Panel
      title={problem}
      note={[`${plan.startedBy}, ${formatPastDay(plan.createdAt)}`, reviewOn && `look again ${formatPastDay(reviewOn)}`].filter(Boolean).join(' · ')}
      action={<StatusChip status={planStateOf(plan, today)} meta={PLAN_STATES} />}
    >
      {goal && <Typography sx={{ mb: 1 }}><strong>Goal:</strong> {goal}</Typography>}
      <Typography sx={{ whiteSpace: 'pre-line' }}>{actions}</Typography>
      {endedAt && <Typography sx={{ mt: 1.5 }}><strong>Ended {formatPastDay(endedAt)} by {plan.endedBy}:</strong> {plan.outcome}</Typography>}
      {!endedAt && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
          <Button size="small" variant="contained" onClick={() => write('REVIEW', 'Look at it again', REVIEW_PLAN_FIELDS, 'Save')}>Look at it again</Button>
          {heldSince ? (
            <Button size="small" variant="outlined" onClick={() => write('RESUME', 'Go on with this plan?', RESUME_PLAN_FIELDS, 'Go on')}>Go on</Button>
          ) : (
            <Button size="small" color="inherit" onClick={() => write('HOLD', 'Put this plan on hold?', HOLD_PLAN_FIELDS, 'Put on hold')}>Put on hold</Button>
          )}
          <Button size="small" color="inherit" onClick={end}>End</Button>
        </Box>
      )}
      {entries.length > 0 && (
        <Box sx={{ mt: 2.5 }}>
          <EntryList
            items={entries.map((entry) => ({
              id: entry.id,
              title: [PLAN_ENTRIES[entry.kind], entry.progress && PLAN_PROGRESS[entry.progress]].filter(Boolean).join(', '),
              lines: [entry.text],
              by: [`${entry.writtenBy}, ${formatPastMoment(entry.createdAt)}`, entry.nextReviewOn && `look again ${formatPastDay(entry.nextReviewOn)}`].filter(Boolean).join(' · '),
            }))}
          />
        </Box>
      )}
    </Panel>
  )
}

/** What the nurses and doctors want to reach with the patient, at home or on the ward, running plans first. */
function CarePlansSection({ record }) {
  const { patient } = record
  const query = useSection(patient.id, 'care-plans')
  const { ask, dialogs } = useSectionForms(patient.id, 'care-plans')
  const today = hospitalDay()

  const add = () => {
    const requestKey = newRequestKey()
    ask({ title: 'Start a care plan', fields: PLAN_FIELDS, change: (values) => ({ part: 'care-plans', values: { ...values, requestKey } }), submitLabel: 'Start plan' })
  }

  return (
    <Section query={query}>
      {({ rows }) => (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
            <Typography color="textSecondary">{rows.length ? 'Plans stay with the patient after a stay, until somebody ends them.' : 'No care plans yet.'}</Typography>
            {!patient.diedAt && <Button variant="contained" onClick={add} sx={{ flexShrink: 0 }}>Start a plan</Button>}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 2.5, alignItems: 'start' }}>
            {rows.map((plan) => <Plan key={plan.id} plan={plan} today={today} ask={ask} />)}
          </Box>
          <FormDialogs {...dialogs} />
        </>
      )}
    </Section>
  )
}

export default CarePlansSection
