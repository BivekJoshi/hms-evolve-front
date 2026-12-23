import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Baby from './Baby.jsx'
import Facts from './Facts.jsx'
import LabourPanel from './LabourPanel.jsx'
import Columns from '../common/Columns.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import EntryList from '../record/EntryList.jsx'
import {
  BABY_POSITIONS,
  BIRTH_WAYS,
  birthFields,
  birthPayload,
  birthValues,
  checkFields,
  CORRECT_FACTS_FIELDS,
  DUE_BY,
  END_FIELDS,
  factsPayload,
  labourFields,
  PREGNANCY_ENDS,
  sayWeek,
  WRONG_RECORD_FIELD,
} from '../../constants/maternity.js'
import { REASON_FIELDS } from '../../constants/record.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { tokens } from '../../theme/tokens.js'
import { formatPastDay, formatPastMoment, hospitalDay, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const LATE = { LATE: { label: 'Check-up missed', color: 'error' }, PAST_DUE: { label: 'Past the due day', color: 'warning' } }

const sayFacts = (facts) =>
  [
    facts.scanDueOn && `Due ${formatPastDay(facts.scanDueOn)} by a scan${facts.scanOn ? ` of ${formatPastDay(facts.scanOn)}` : ''}`,
    facts.lastPeriodOn && `Last period ${formatPastDay(facts.lastPeriodOn)}`,
    facts.babies > 1 && `${facts.babies} babies expected`,
    Number.isFinite(facts.pregnanciesBefore) && `Pregnancies before: ${facts.pregnanciesBefore}`,
    Number.isFinite(facts.birthsBefore) && `Births before: ${facts.birthsBefore}`,
    Number.isFinite(facts.livingChildren) && `Living children: ${facts.livingChildren}`,
  ].filter(Boolean).join(' · ')

const describeCheck = ({ vitals, fundalHeight, heartbeat, heartbeat2, position }) =>
  [
    vitals?.systolic && `${vitals.systolic}/${vitals.diastolic} mmHg`,
    vitals?.weight && `${vitals.weight} kg`,
    vitals?.pulse && `pulse ${vitals.pulse}`,
    fundalHeight && `womb ${fundalHeight} cm`,
    heartbeat && `baby’s heart ${[heartbeat, heartbeat2].filter(Boolean).join(' and ')}`,
    position && BABY_POSITIONS[position].toLowerCase(),
  ].filter(Boolean).join(' · ')

/** "Baby of Sita Rai", or with a number among those that live: a list the front desk reads must not point to a stillborn one. */
function nameFor(baby, babies, motherName) {
  const living = babies.filter((row) => row.isAlive)
  return living.length > 1 ? `Baby ${living.indexOf(baby) + 1} of ${motherName}` : `Baby of ${motherName}`
}

/** What was said before and no longer counts. */
function Earlier({ pregnancy }) {
  const [isShown, setIsShown] = useState(false)
  const { earlierFacts, earlierBirths, earlierEndings, facts } = pregnancy
  const items = [
    ...earlierBirths.map((birth) => ({
      id: `birth-${birth.id}`,
      title: `Birth ${formatPastMoment(birth.bornAt)}`,
      lines: [[BIRTH_WAYS[birth.way], `delivered by ${birth.deliveredBy}`, birth.bloodLossMl !== null && `${birth.bloodLossMl} ml blood lost`].filter(Boolean).join(' · '), birth.complications, `${birth.cancelledBy}, ${formatPastMoment(birth.cancelledAt)}: ${birth.cancelReason}`],
      children: <Box sx={{ mt: 1, display: 'grid', gap: 2 }}>{birth.babies.map((baby) => <Baby key={baby.id} baby={baby} isOnly={birth.babies.length === 1} />)}</Box>,
    })),
    ...earlierEndings.map((ending) => ({ id: `end-${ending.id}`, title: `${PREGNANCY_ENDS[ending.endedAs].label}, ${formatPastDay(ending.day)}`, lines: [ending.note, `${ending.cancelledBy}, ${formatPastMoment(ending.cancelledAt)}: ${ending.cancelReason}`] })),
    ...earlierFacts.map((row, index) => ({ id: `facts-${row.id}`, title: 'Dates and history', lines: [sayFacts(row), row.history, row.risks, `Changed: ${(earlierFacts[index - 1] ?? facts).reason}`], by: `${row.writtenBy}, ${formatPastMoment(row.createdAt)}` })),
  ].map((item) => ({ ...item, isPast: true }))
  return (
    <Panel title="As it stood before" action={<Button size="small" color="inherit" onClick={() => setIsShown(!isShown)}>{isShown ? 'Hide' : `Show ${items.length}`}</Button>}>
      {isShown ? <EntryList items={items} /> : <Typography color="textSecondary">Corrected since, and kept.</Typography>}
    </Panel>
  )
}

/** One pregnancy: its dates and check-ups, the labour, the birth and the babies. */
function Pregnancy({ pregnancy, patient, bloodGroup, ask, startsOpen }) {
  const { user } = useAuth()
  const [isShown, setIsShown] = useState(startsOpen)
  const { id, dueOn, dueBy, week, endedAs, endedOn, nextCheckOn, facts, checks, labour, birth, ending } = pregnancy
  const today = hospitalDay()
  const isOpen = !endedAs
  const canFollow = isOpen && !patient.diedAt
  const hasEarlier = [pregnancy.earlierFacts, pregnancy.earlierBirths, pregnancy.earlierEndings].some((list) => list.length > 0)
  const at = `maternity/${id}`
  const userName = user?.name

  const correct = () =>
    ask({
      title: 'Correct dates and history',
      fields: CORRECT_FACTS_FIELDS,
      initialValues: { ...facts, reason: '', datesUnknown: !facts.lastPeriodOn && !facts.scanDueOn },
      change: (values) => ({ part: `${at}/facts`, values: { ...factsPayload(values), factsId: facts.id } }),
      submitLabel: 'Save',
    })
  const check = () => {
    const requestKey = newRequestKey()
    ask({ title: 'Check-up', text: 'Leave out anything you did not measure.', fields: checkFields(facts.babies), change: (values) => ({ part: `${at}/checks`, values: { ...values, requestKey } }), submitLabel: 'Save check-up' })
  }
  const addLabour = () => {
    const requestKey = newRequestKey()
    ask({
      title: 'Labour reading',
      text: 'Leave out anything you did not look at.',
      fields: labourFields(facts.babies),
      initialValues: { takenAt: toLocalInput(birth?.bornAt) },
      change: ({ takenAt, ...values }) => ({ part: `${at}/labour`, values: { ...values, takenAt: toMoment(takenAt), requestKey } }),
      submitLabel: 'Save reading',
    })
  }
  const crossOut = (part, title, text = 'It stays to be seen, and no longer counts.') => ask({ title, text, fields: REASON_FIELDS, change: (values) => ({ part, values }), submitLabel: 'Cross out' })
  const writeBirth = () => {
    const requestKey = newRequestKey()
    ask({
      title: birth ? 'Correct the birth' : 'Write down the birth',
      text: birth && 'Put in all of it as it should be. The sex and birthday on a baby’s own page follow; its name is changed there by the front desk.',
      fields: birthFields(Boolean(birth)),
      initialValues: birth ? birthValues(birth, toLocalInput) : { bornAt: toLocalInput(), deliveredBy: userName, count: facts.babies },
      change: (values) => ({ part: birth ? `${at}/births/${birth.id}/correct` : `${at}/births`, values: { ...birthPayload(values, toMoment), requestKey } }),
      submitLabel: 'Save birth',
    })
  }
  const cancelBirth = () => ask({ title: 'Cancel this birth?', text: 'Only if it never was, such as in the wrong record. The pregnancy then goes on.', fields: REASON_FIELDS, moreFields: ({ code }) => (code === 'BABY_REGISTERED' ? [WRONG_RECORD_FIELD] : undefined), change: ({ isWrongRecord, ...values }) => ({ part: `${at}/births/${birth?.id}/cancel`, values: { ...values, ...(isWrongRecord && { anyway: ['BABY_REGISTERED'] }) } }), submitLabel: 'Cancel birth' })
  const end = () => ask({ title: 'End this pregnancy without a birth here', fields: END_FIELDS, initialValues: { day: today }, change: (values) => ({ part: `${at}/end`, values }), submitLabel: 'End' })
  const goOn = () => ask({ title: 'Follow this pregnancy again?', fields: REASON_FIELDS, change: (values) => ({ part: `${at}/reopen`, values: { ...values, endingId: ending?.id } }), submitLabel: 'Follow again' })

  const isLate = canFollow && nextCheckOn && nextCheckOn < today
  const isPastDue = canFollow && dueOn && dueOn < today
  const title = isOpen ? (sayWeek(week) ? `Pregnant, ${sayWeek(week)}` : 'Pregnant, dates unknown') : `Pregnancy until ${formatPastDay(endedOn)}`

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Panel
        title={title}
        note={!isOpen && sayWeek(week) ? `After ${sayWeek(week)}` : undefined}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            {isPastDue && <StatusChip status="PAST_DUE" meta={LATE} />}
            {isLate && <StatusChip status="LATE" meta={LATE} />}
            {endedAs && <StatusChip status={endedAs} meta={PREGNANCY_ENDS} />}
            {!isOpen && <Button size="small" color="inherit" onClick={() => setIsShown(!isShown)} aria-expanded={isShown}>{isShown ? 'Hide' : 'Show'}</Button>}
          </Box>
        }
      >
        <Facts
          facts={[
            [`${isOpen ? 'Due' : 'Was due'} ${DUE_BY[dueBy] ?? ''}`, dueOn && formatPastDay(dueOn)],
            ['Next check-up', isOpen && nextCheckOn && formatPastDay(nextCheckOn)],
            ['Babies expected', facts.babies > 1 && facts.babies],
            ['Pregnancies before', facts.pregnanciesBefore],
            ['Births before', facts.birthsBefore],
            ['Living children', facts.livingChildren],
            ['Blood group', bloodGroup],
          ]}
        />
        {facts.risks && <Alert severity="warning" sx={{ mt: 2, whiteSpace: 'pre-line' }}><strong>Risks:</strong> {facts.risks}</Alert>}
        {facts.history && <Typography sx={{ mt: 1.5, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}><strong>Earlier:</strong> {facts.history}</Typography>}
        {ending?.note && <Typography sx={{ mt: 1.5, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{ending.note}</Typography>}
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>
          {[`${facts.writtenBy}, ${formatPastMoment(facts.createdAt)}`, ending && `ended by ${ending.endedBy}`].filter(Boolean).join(' · ')}
        </Typography>
        {(isOpen || ending) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
            {canFollow && <Button size="small" variant="contained" onClick={check}>Check-up</Button>}
            {isOpen && <Button size="small" variant="outlined" onClick={addLabour}>Labour reading</Button>}
            {isOpen && <Button size="small" variant="outlined" onClick={writeBirth}>Write down the birth</Button>}
            {isOpen && <Button size="small" color="inherit" onClick={correct}>Correct</Button>}
            {isOpen && <Button size="small" color="inherit" onClick={end}>Ended otherwise</Button>}
            {ending && !patient.diedAt && <Button size="small" color="inherit" onClick={goOn}>Follow again</Button>}
          </Box>
        )}
      </Panel>

      {isShown && (
        <>
          {birth && (
            <Panel
              title={`Birth, ${formatPastMoment(birth.bornAt)}`}
              note={`${birth.recordedBy}, ${formatPastMoment(birth.createdAt)}`}
              action={
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" color="inherit" onClick={writeBirth}>Correct</Button>
                  <Button size="small" color="inherit" onClick={cancelBirth}>Cancel birth</Button>
                </Box>
              }
            >
              <Facts facts={[['How', BIRTH_WAYS[birth.way]], ['Delivered by', birth.deliveredBy], ['After', sayWeek(birth.week)], ['Blood lost', birth.bloodLossMl !== null && `${birth.bloodLossMl} ml`]]} />
              {birth.complications && <Typography sx={{ mt: 1.5, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}><strong>Complications:</strong> {birth.complications}</Typography>}
              <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${tokens.lineSoft}`, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 3 }}>
                {birth.babies.map((baby) => <Baby key={baby.id} baby={baby} offeredName={nameFor(baby, birth.babies, patient.name)} isOnly={birth.babies.length === 1} ask={ask} />)}
              </Box>
            </Panel>
          )}
          {(labour.length > 0 || birth) && <LabourPanel labour={labour} onAdd={isOpen || birth ? addLabour : undefined} onCrossOut={(row) => crossOut(`${at}/labour/${row.id}/cancel`, 'Cross out this reading?')} />}
          <Columns sideWidth="minmax(0, 1fr)" side={hasEarlier && <Earlier pregnancy={pregnancy} />}>
            <Panel title="Check-ups">
              <EntryList
                empty="None yet."
                items={checks.map((row) => ({
                  id: row.id,
                  isPast: Boolean(row.cancelledAt),
                  title: [formatPastDay(row.createdAt), sayWeek(row.week)].filter(Boolean).join(', '),
                  lines: [describeCheck(row), row.note, row.nextOn && `Next check-up ${formatPastDay(row.nextOn)}`, row.cancelledAt && `Crossed out by ${row.cancelledBy}: ${row.cancelReason}`],
                  by: row.checkedBy,
                  action: !row.cancelledAt && <Button size="small" color="inherit" onClick={() => crossOut(`${at}/checks/${row.id}/cancel`, 'Cross out this check-up?', 'It stays to be seen, and no longer counts. The same for the weight, pressure and pulse taken with it.')}>Cross out</Button>,
                }))}
              />
            </Panel>
          </Columns>
        </>
      )}
    </Box>
  )
}

export default Pregnancy
