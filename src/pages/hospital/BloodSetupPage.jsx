import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { componentFields, COMPONENTS, onlyChanged, RULE_FIELDS, toComponent } from '../../constants/blood.js'
import { useBloodSetup, useBloodSetupChange } from '../../hooks/useBlood.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'

/** What the hospital itself decides about its blood: tests, days, smallest stock and prices. Nothing is assumed. */
function BloodSetupPage() {
  const { data: setup, isPending, error } = useBloodSetup()
  const change = useBloodSetupChange()
  const turn = useBloodSetupChange()
  const dialogs = useFormDialog({ change })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { components, tests, services, donorRestDays, matchHours } = setup
  const nameOf = (id) => services.find((service) => service.id === id)?.name
  const editRules = () => dialogs.open('change', { title: 'Donors and crossmatches', fields: RULE_FIELDS, initialValues: { donorRestDays, matchHours }, toPayload: (values) => ({ method: 'put', ...onlyChanged(RULE_FIELDS, { donorRestDays, matchHours }, values) }), submitLabel: 'Save' })
  const addTest = () => dialogs.open('change', { title: 'Add a test', text: 'From now on no unit becomes available without a clear result of it.', fields: [{ name: 'name', label: 'Test', required: true, full: true }], toPayload: (values) => ({ part: 'tests', ...values }), submitLabel: 'Add test' })
  const edit = (row) => {
    const fields = componentFields(services)
    const initialValues = { ...row, ...row.minimums }
    dialogs.open('change', {
      title: COMPONENTS[row.component],
      fields,
      initialValues,
      toPayload: (values) => ({ part: 'components', method: 'put', component: row.component, ...onlyChanged(fields, initialValues, values, toComponent) }),
      submitLabel: 'Save',
    })
  }

  return (
    <>
      <PageHeader title="Blood bank settings" description="The program assumes nothing: what is left blank here is not checked, or is asked for each unit." />
      {turn.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={turn.reset}>{turn.error.message}</Alert>}
      <Columns
        side={
          <>
            <Panel title="Tests every unit needs" action={<Button size="small" variant="outlined" onClick={addTest}>Add</Button>}>
              <EntryList
                empty="No test on the list. Until there is one, a person has to vouch for each unit with their name."
                items={tests.map((test) => ({
                  id: test.id,
                  title: test.name,
                  isPast: !test.isActive,
                  lines: [!test.isActive && 'Turned off'],
                  action: <Button size="small" color="inherit" onClick={() => turn.mutate({ part: `tests/${test.id}`, method: 'patch', isActive: !test.isActive })}>{test.isActive ? 'Turn off' : 'Turn on'}</Button>,
                }))}
              />
            </Panel>
            <Panel title="Donors and crossmatches" action={<Button size="small" variant="outlined" onClick={editRules}>Change</Button>}>
              <Typography>{donorRestDays ? `${donorRestDays} days between two donations.` : 'The days between two donations are not checked.'}</Typography>
              <Typography sx={{ mt: 1 }}>{matchHours ? `A crossmatch holds for ${matchHours} hours.` : 'A crossmatch does not run out.'}</Typography>
            </Panel>
          </>
        }
      >
        <DataTable
          query={{ data: components.map((row) => ({ ...row, id: row.component })) }}
          columns={[
            { label: 'Component', render: (row) => <Typography sx={{ fontWeight: 600 }}>{COMPONENTS[row.component]}</Typography> },
            { label: 'Keeps', nowrap: true, render: (row) => (row.shelfLifeDays ? `${row.shelfLifeDays} days` : 'Not set') },
            { label: 'Warn', wide: true, nowrap: true, render: (row) => (row.warnDays ? `${row.warnDays} days before` : 'No') },
            { label: 'Smallest stock', render: (row) => Object.entries(row.minimums).map(([group, count]) => `${group}: ${count}`).join(', ') || 'Not set' },
            { label: 'Charged as', wide: true, render: (row) => nameOf(row.serviceId) ?? 'Nothing' },
            { label: 'Actions', align: 'right', render: (row) => <Button size="small" variant="outlined" onClick={() => edit(row)}>Change</Button> },
          ]}
        />
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default BloodSetupPage
