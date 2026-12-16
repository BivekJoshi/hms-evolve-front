import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import SetupList from '../../components/common/SetupList.jsx'
import { MEDICINE_FORMS, PAIR_FIELDS } from '../../constants/pharmacy.js'
import { medicinePath, ROUTES } from '../../constants/routes.js'
import { useAddPair, useMarkHighAlert, useMarkTimeCritical, useSafety, useUpdatePair } from '../../hooks/usePrescribing.js'
import { tokens } from '../../theme/tokens.js'

const pairColumns = [
  { label: 'Medicines', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.first} with {row.second}</Typography> },
  { label: 'What can happen', wide: true, render: (row) => row.effect },
]

/** Medicines with a mark of the pharmacist's. `mark` saves it as `field`; `usual` are those that have it in most hospitals. */
function MarkedPanel({ title, note, marked, usual, usualTitle, mark, field }) {
  return (
    <Panel title={title} note={note}>
      {mark.isError && <Alert severity="error" sx={{ mb: 1.5 }}>{mark.error.message}</Alert>}
      {marked.length === 0 && <Typography color="textSecondary">None yet.</Typography>}
      {marked.map((medicine) => (
        <Box key={medicine.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1, borderTop: `1px solid ${tokens.line}` }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Link component={RouterLink} to={medicinePath(medicine.id)} sx={{ fontWeight: 600 }}>{medicine.fullName}</Link>
            <Typography variant="body2" color="textSecondary">{MEDICINE_FORMS[medicine.form]}{!medicine.isActive && ', turned off'}</Typography>
          </Box>
          <Button size="small" color="inherit" onClick={() => mark.mutate({ medicineIds: [medicine.id], [field]: false })} disabled={mark.isPending} aria-label={`Take ${medicine.fullName} off the list`}>
            Take off
          </Button>
        </Box>
      ))}
      {usual.length > 0 && (
        <Box sx={{ mt: 2, p: 2, borderRadius: '8px', bgcolor: tokens.amberTint }}>
          <Typography sx={{ fontWeight: 700 }}>{usualTitle}</Typography>
          <Typography variant="body2" sx={{ mb: 1.5 }}>{usual.map((medicine) => medicine.fullName).join(', ')}</Typography>
          <Button size="small" variant="contained" onClick={() => mark.mutate({ medicineIds: usual.map((medicine) => medicine.id), [field]: true })} loading={mark.isPending}>
            {usual.length === 1 ? 'Add it' : `Add these ${usual.length}`}
          </Button>
        </Box>
      )}
      <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
        Add others with Edit in the <Link component={RouterLink} to={ROUTES.MEDICINES}>medicine list</Link>.
      </Typography>
    </Panel>
  )
}

/** What the pharmacist decides for everyone who prescribes and gives medicines. */
function MedicineSafetyPage() {
  const query = useSafety()
  const highAlert = useMarkHighAlert()
  const timeCritical = useMarkTimeCritical()
  const create = useAddPair()
  const addUsual = useAddPair()
  const update = useUpdatePair()
  const toggle = useUpdatePair()
  const { data, error } = query
  const usualPairs = data?.usualPairs ?? []

  return (
    <Box>
      <PageHeader title="Medicine safety" description="Doctors are warned while they write a prescription: about allergies, about the same medicine twice, and about the pairs on this list." />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      <Columns sideWidth="400px" side={
          data && (
            <>
              <MarkedPanel title="High-alert medicines" note="On the ward a colleague checks each dose before it is given." marked={data.highAlert} usual={data.usualHighAlert} usualTitle="Usually high-alert elsewhere" mark={highAlert} field="isHighAlert" />
              <MarkedPanel title="Time-critical medicines" note="On the ward a dose is late after half an hour. Others have at least an hour." marked={data.timeCritical} usual={data.usualTimeCritical} usualTitle="Usually time-critical elsewhere" mark={timeCritical} field="isTimeCritical" />
            </>
          )
        }
      >
        {usualPairs.length > 0 && (
          <Alert
            severity="info"
            action={<Button color="inherit" size="small" onClick={() => addUsual.mutate({ usual: true })} loading={addUsual.isPending} sx={{ whiteSpace: 'nowrap' }}>Add them</Button>}
          >
            {usualPairs.length} pairs that hospitals often warn about are not on your list, such as {usualPairs[0].first} with {usualPairs[0].second}. Your pharmacist should read them before adding, and turn off what doesn’t suit you.
            {addUsual.isError && <Box sx={{ fontWeight: 600 }}>{addUsual.error.message}</Box>}
          </Alert>
        )}
        <SetupList
          title="Pairs to warn about"
          description="A medicine counts by its name, by what it contains, and by its group."
          addLabel="Add pair"
          query={{ ...query, data: data?.pairs.map((pair) => ({ ...pair, name: `${pair.first} with ${pair.second}` })) }}
          create={create}
          update={update}
          toggle={toggle}
          fields={PAIR_FIELDS}
          columns={pairColumns}
          empty="No pairs yet, so nobody is warned about any."
        />
      </Columns>
    </Box>
  )
}

export default MedicineSafetyPage
