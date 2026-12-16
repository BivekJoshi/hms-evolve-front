import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import LibraryField from './LibraryField.jsx'
import LinkField from './LinkField.jsx'
import MoveButtons from './MoveButtons.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { newItem, SECTIONS } from '../../constants/siteSections.js'
import { useDepartments } from '../../hooks/useStaff.js'
import { tokens } from '../../theme/tokens.js'

function DepartmentField({ field, value, onChange }) {
  const { data: departments = [] } = useDepartments()
  const options = [{ value: '', label: 'All doctors' }, ...departments.map(({ id, name }) => ({ value: id, label: name }))]
  return <FormFieldGrid fields={[{ ...field, type: 'select', full: true, options }]} values={{ [field.name]: value ?? '' }} onChange={(name, next) => onChange(next || null)} />
}

/** The fields of a section or of one of its items, in their order; plain ones that follow each other share a grid. */
function Fields({ fields, values, onChange }) {
  const groups = []
  for (const field of fields) {
    const isPlain = !['picture', 'file', 'link', 'department'].includes(field.type)
    if (isPlain && groups.at(-1)?.plain) groups.at(-1).plain.push(field)
    else groups.push(isPlain ? { plain: [field] } : { field })
  }
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {groups.map(({ plain, field }) => {
        if (plain) return <FormFieldGrid key={plain[0].name} fields={plain} values={values} onChange={onChange} />
        const { name, label, type } = field
        const change = (value) => onChange(name, value)
        if (type === 'link') return <LinkField key={name} value={values[name]} onChange={change} wordsLabel={`Words on the ${label.toLowerCase()}`} />
        if (type === 'department') return <DepartmentField key={name} field={field} value={values[name]} onChange={change} />
        return <LibraryField key={name} label={label} kind={type} value={values[name]} onChange={change} />
      })}
    </Box>
  )
}

/** What can be written in a section: its own fields, and the things it has several of. */
function SectionFields({ section, onChange }) {
  const { fields, item } = SECTIONS[section.type]
  const items = section.items ?? []
  const changeItems = (next) => onChange('items', next)

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {fields && <Fields fields={fields} values={section} onChange={onChange} />}
      {item && (
        <>
          {items.map((entry, index) => (
            <Box key={entry.key} sx={{ p: 2, borderRadius: 2, bgcolor: tokens.wash, border: `1px solid ${tokens.lineSoft}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <Typography variant="body2" sx={{ mr: 'auto', fontWeight: 600 }}>{item.name[0].toUpperCase() + item.name.slice(1)} {index + 1}</Typography>
                <MoveButtons rows={items} index={index} name={`${item.name} ${index + 1}`} onChange={changeItems} />
              </Box>
              <Fields fields={item.fields} values={entry} onChange={(name, value) => changeItems(items.map((other, at) => (at === index ? { ...other, [name]: value } : other)))} />
            </Box>
          ))}
          {items.length < item.most && <Button startIcon={<AddOutlined />} onClick={() => changeItems([...items, newItem(section.type)])} sx={{ justifySelf: 'start' }}>Add a {item.name}</Button>}
        </>
      )}
    </Box>
  )
}

export default SectionFields
