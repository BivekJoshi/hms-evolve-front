import Button from '@mui/material/Button'
import Panel from '../common/Panel.jsx'
import EntryList from '../record/EntryList.jsx'
import { memberFields, memberPayload, THEATRE_ROLES } from '../../constants/theatre.js'

/** Who takes part beside the surgeon and the anaesthetist, who stand in the plan. `people` are the colleagues to choose from; without them it is only read. */
function TeamPanel({ surgery, people, dialogs, remove }) {
  const taken = [surgery.surgeon.id, surgery.anaesthetist?.id, ...surgery.members.map(({ userId }) => userId)]

  const add = () =>
    dialogs.open('member', {
      title: 'Add someone to the team',
      fields: memberFields(people.filter(({ id }) => !taken.includes(id))),
      initialValues: { role: 'ASSISTANT' },
      toPayload: (values) => ({ id: surgery.id, ...memberPayload(values) }),
      submitLabel: 'Add',
    })

  return (
    <Panel title="Team" action={people && <Button size="small" onClick={add}>Add</Button>}>
      <EntryList
        empty="Nobody else is written down yet."
        items={surgery.members.map(({ id, role, name }) => ({
          id,
          title: name,
          by: THEATRE_ROLES[role],
          action: people && (
            <Button size="small" color="inherit" aria-label={`Take ${name} off the team`} loading={remove.isPending && remove.variables?.memberId === id} onClick={() => remove.mutate({ id: surgery.id, memberId: id })}>
              Remove
            </Button>
          ),
        }))}
      />
    </Panel>
  )
}

export default TeamPanel
