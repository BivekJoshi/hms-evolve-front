import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import EntryList from './EntryList.jsx'
import Section from './Section.jsx'
import Columns from '../common/Columns.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { describeDiet, dietFields, dietPayload, dietValues, SERVED } from '../../constants/meals.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'
import { formatPastDay, formatPastMoment } from '../../utils/hospitalTime.js'

const wordsOf = ({ diet, other }) => describeDiet({ diet, words: other })
const FOOD = { true: { label: 'Food', color: 'error' }, false: { label: 'Not food', color: 'default' }, null: { label: 'Not sorted yet', color: 'warning' } }

/** What the patient may eat while in the hospital, what it was before, and how the meals went. */
function DietSection({ record }) {
  const { patient } = record
  const query = useSection(patient.id, 'diet')
  const { ask, dialogs } = useSectionForms(patient.id, 'diet')

  return (
    <Section query={query}>
      {({ stay, current, rows, allergies, allergiesChecked, meals }) => {
        const isHere = Boolean(stay)
        const earlier = rows.filter((row) => row.id !== current?.id)
        const set = () =>
          ask({
            title: current ? 'Change the diet' : 'Set the diet',
            text: 'The kitchen sees it with the name, the bed and the food the patient can’t have.',
            fields: dietFields(allergies),
            initialValues: dietValues(current, allergies),
            change: (values) => ({ part: 'diet', values: dietPayload(values, allergies) }),
            submitLabel: 'Save diet',
          })
        return (
          <>
            <Columns
              sideWidth="minmax(0, 1fr)"
              side={
                <Panel title="Meals">
                  <EntryList
                    empty="No meals have been marked yet."
                    items={meals.map((meal) => ({
                      id: meal.id,
                      title: `${meal.mealName}, ${formatPastDay(meal.day)}`,
                      chip: <StatusChip status={String(meal.isTaken)} meta={SERVED} />,
                      lines: [meal.note],
                      by: [meal.diet ? describeDiet({ diet: meal.diet, words: meal.dietWords }) : 'No diet was set', meal.markedBy].join(' · '),
                    }))}
                  />
                </Panel>
              }
            >
              <Panel title="Diet now" action={isHere && <Button variant="contained" onClick={set}>{current ? 'Change' : 'Set the diet'}</Button>}>
                {!isHere && <Typography color="textSecondary">A diet is set while the patient is in a bed here.</Typography>}
                {isHere && !current && <Alert severity="warning">No diet has been set. The kitchen has to ask before it serves anything.</Alert>}
                {isHere && current && (
                  <>
                    <Typography sx={{ fontSize: '1.25rem', fontWeight: 700 }} color={current.diet === 'NOTHING' ? 'error' : undefined}>{wordsOf(current)}</Typography>
                    {current.note && <Typography>{current.note}</Typography>}
                    <Typography variant="body2" color="textSecondary">{current.setBy}, {formatPastMoment(current.createdAt)}</Typography>
                  </>
                )}
              </Panel>
              <Panel title="Allergies" note="The kitchen is told of those to food, and of those not sorted yet">
                <EntryList
                  empty={allergiesChecked ? 'None, the patient was asked.' : 'Not asked yet. Write them down under Allergies and warnings.'}
                  items={allergies.map((allergy) => ({ id: allergy.id, title: allergy.substance, chip: <StatusChip status={String(allergy.isFood)} meta={FOOD} />, lines: [allergy.reaction, allergy.isSevere && 'Life-threatening'] }))}
                />
              </Panel>
              {earlier.length > 0 && (
                <Panel title="Before">
                  <EntryList items={earlier.map((row) => ({ id: row.id, title: wordsOf(row), lines: [row.note], by: `${row.setBy}, ${formatPastMoment(row.createdAt)}`, isPast: true }))} />
                </Panel>
              )}
            </Columns>
            <FormDialogs {...dialogs} />
          </>
        )
      }}
    </Section>
  )
}

export default DietSection
