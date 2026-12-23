import { useState } from 'react'
import { Navigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { storeRequestPath } from '../../constants/routes.js'
import { STORE_CATEGORIES } from '../../constants/store.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAskStore, useStoreChoices } from '../../hooks/useStore.js'
import { tokens } from '../../theme/tokens.js'

const placeFields = ({ wards, departments }) => [
  {
    name: 'place',
    label: 'For',
    type: 'choice',
    required: true,
    full: true,
    options: [...wards.map(({ id, name }) => ({ value: `wardId ${id}`, label: name, group: 'Wards' })), ...departments.map(({ id, name }) => ({ value: `departmentId ${id}`, label: name, group: 'Departments' }))],
  },
  { name: 'note', label: 'Note', full: true, maxLength: 255, hint: 'Optional. No names of patients' },
  { name: 'isUrgent', label: 'Needed at once', type: 'checkbox', full: true },
]

/** Ask the general store for things, for a ward or a department. */
function NewStoreRequestPage() {
  const { data: choices, isPending, error } = useStoreChoices()
  const ask = useAskStore()
  const [lines, setLines] = useState([]) // { item, quantity }
  const [values, setValues] = useState({ place: '', note: '', isUrgent: false })
  const [problem, setProblem] = useState('')
  const [requestKey] = useState(newRequestKey)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  // Not from the mutation: the guard below would still see unsaved changes and stop it.
  if (ask.isSuccess) return <Navigate to={storeRequestPath(ask.data.request.id)} replace />

  const left = choices.items.filter((item) => !lines.some((line) => line.item.id === item.id)).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))

  const handleSubmit = () => {
    const bare = lines.find((line) => !(Number(line.quantity) > 0))
    const found = !lines.length ? 'Add at least one thing.' : bare ? `${bare.item.name}: enter how many.` : !values.place ? 'Choose the ward or department it is for.' : ''
    setProblem(found)
    if (found) return
    const [place, id] = values.place.split(' ')
    ask.mutate({ [place]: Number(id), note: values.note, isUrgent: values.isUrgent, requestKey, lines: lines.map(({ item, quantity }) => ({ itemId: item.id, quantity: Number(quantity) })) })
  }

  return (
    <>
      <UnsavedGuard hasChanges={lines.length > 0} />
      <PageHeader title="Ask the store" />
      <Columns
        side={
          <Panel title="Where it goes">
            <FormFieldGrid fields={placeFields(choices)} values={values} onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))} disabled={ask.isPending} />
            <Box sx={{ mt: 2 }}>
              <ActionRow>
                {(problem || ask.isError) && <Alert severity="error">{problem || ask.error.message}</Alert>}
                <Button variant="contained" size="large" loading={ask.isPending} onClick={handleSubmit}>Ask the store</Button>
              </ActionRow>
            </Box>
          </Panel>
        }
      >
        <Panel title="What is needed">
          {choices.items.length === 0 ? (
            <Typography color="textSecondary">The store has no items yet. The admin or the pharmacist adds them.</Typography>
          ) : (
            <Autocomplete
              key={lines.length}
              options={left}
              groupBy={(item) => STORE_CATEGORIES[item.category]}
              getOptionLabel={(item) => item.name}
              getOptionKey={(item) => item.id}
              value={null}
              onChange={(event, item) => item && setLines((current) => [...current, { item, quantity: '' }])}
              noOptionsText="Not in the store"
              renderInput={(props) => <TextField {...props} label="Add a thing" />}
              sx={{ maxWidth: 520 }}
            />
          )}
          <Box component="ul" sx={{ listStyle: 'none', m: 0, mt: 2, p: 0 }}>
            {lines.map(({ item, quantity }) => (
              <Box component="li" key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{item.name}</Typography>
                  <Typography variant="body2" color="textSecondary">Counted in: {item.unit}</Typography>
                </Box>
                <TextField
                  size="small"
                  type="number"
                  label="How many"
                  value={quantity}
                  onChange={(event) => setLines((current) => current.map((line) => (line.item.id === item.id ? { ...line, quantity: event.target.value } : line)))}
                  slotProps={{ htmlInput: { min: 1, step: 1, inputMode: 'numeric' } }}
                  sx={{ width: 110 }}
                />
                <IconButton aria-label={`Remove ${item.name}`} onClick={() => setLines((current) => current.filter((line) => line.item.id !== item.id))}><DeleteOutlined /></IconButton>
              </Box>
            ))}
          </Box>
        </Panel>
      </Columns>
    </>
  )
}

export default NewStoreRequestPage
