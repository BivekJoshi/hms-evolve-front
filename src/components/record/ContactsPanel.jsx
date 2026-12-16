import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { CONTACT_FIELDS } from '../../constants/record.js'

const FIRST = { FIRST: { label: 'Call first', color: 'info' } }

/** Whom to call about the patient. */
function ContactsPanel({ contacts, ask }) {
  const add = () =>
    ask({ title: 'Add a contact', fields: CONTACT_FIELDS, initialValues: { callFirst: contacts.length === 0 }, change: (values) => ({ part: 'contacts', values }), submitLabel: 'Add contact' })
  const edit = (contact) =>
    ask({
      title: `Edit ${contact.name}`,
      fields: CONTACT_FIELDS,
      initialValues: contact,
      change: (values) => ({ method: 'put', part: `contacts/${contact.id}`, values }),
      submitLabel: 'Save changes',
    })
  const remove = (contact) =>
    ask({ title: `Remove ${contact.name}?`, change: () => ({ method: 'delete', part: `contacts/${contact.id}` }), submitLabel: 'Remove contact' })

  return (
    <Panel title="Contacts" action={<Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      <EntryList
        empty="Nobody to call yet."
        items={contacts.map((contact) => ({
          id: contact.id,
          title: `${contact.name}, ${contact.relation}`,
          chip: contact.callFirst && <StatusChip status="FIRST" meta={FIRST} />,
          by: (
            <>
              <Link href={`tel:${contact.phone}`}>{contact.phone}</Link>
              {contact.address && ` · ${contact.address}`}
            </>
          ),
          action: (
            <>
              <Button size="small" color="inherit" onClick={() => edit(contact)}>Edit</Button>
              <Button size="small" color="inherit" onClick={() => remove(contact)}>Remove</Button>
            </>
          ),
        }))}
      />
    </Panel>
  )
}

export default ContactsPanel
