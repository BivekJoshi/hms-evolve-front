import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { SERVICE_FIELDS, SETUP_STATUS, TAX_FIELDS, TAX_SCOPES } from '../../constants/billing.js'
import { useCreateService, useCreateTaxRule, useServices, useTaxRules, useUpdateService, useUpdateTaxRule } from '../../hooks/useBilling.js'
import { formatMoney } from '../../utils/format.js'

/** A short list the admin adds to, edits, and turns on or off. `create`, `update` and `toggle` are its mutations. */
function SetupList({ title, description, addLabel, query, create, update, toggle, fields, newValues, columns, empty }) {
  const [dialog, setDialog] = useState(null) // { item } | null; item undefined = new
  const item = dialog?.item
  const itemId = item?.id

  const open = (next) => {
    create.reset()
    update.reset()
    setDialog(next)
  }

  return (
    <Box component="section" sx={{ mb: 5 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ maxWidth: 560 }}>
          <Typography variant="h3" component="h2">{title}</Typography>
          <Typography variant="body2" color="text.secondary">{description}</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={() => open({})}>
          {addLabel}
        </Button>
      </Box>
      {toggle.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={toggle.reset}>{toggle.error.message}</Alert>}
      <DataTable
        query={query}
        empty={empty}
        columns={[
          ...columns,
          { label: 'Status', render: (row) => <StatusChip status={String(row.isActive)} meta={SETUP_STATUS} /> },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: (row) => (
              <Box sx={{ display: 'inline-flex', gap: 1 }}>
                <Button size="small" variant="outlined" onClick={() => open({ item: row })}>Edit</Button>
                <Button
                  size="small"
                  color="inherit"
                  loading={toggle.isPending && toggle.variables?.id === row.id}
                  onClick={() => toggle.mutate({ id: row.id, isActive: !row.isActive })}
                >
                  {row.isActive ? 'Turn off' : 'Turn on'}
                </Button>
              </Box>
            ),
          },
        ]}
      />
      {dialog && (
        <FormDialog
          title={item ? `Edit ${item.name}` : addLabel}
          text={item ? 'Bills already made stay the same.' : undefined}
          fields={fields}
          initialValues={item ?? newValues}
          mutation={item ? update : create}
          toPayload={(values) => (itemId ? { id: itemId, ...values } : values)}
          submitLabel={item ? 'Save changes' : addLabel}
          onClose={() => setDialog(null)}
          onSaved={() => setDialog(null)}
        />
      )}
    </Box>
  )
}

const nameColumn = { label: 'Name', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> }

function BillingSetupPage() {
  const taxRules = useTaxRules()
  const createTaxRule = useCreateTaxRule()
  const updateTaxRule = useUpdateTaxRule()
  const toggleTaxRule = useUpdateTaxRule()
  const services = useServices()
  const createService = useCreateService()
  const updateService = useUpdateService()
  const toggleService = useUpdateService()

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <PageHeader title="Prices and tax" description="What new bills charge. Each doctor's consultation fee is set on the doctor's own page." />
      <SetupList
        title="Tax rules"
        description="Added on top of the price. With no tax rule in use, bills carry no tax."
        addLabel="Add tax rule"
        query={taxRules}
        create={createTaxRule}
        update={updateTaxRule}
        toggle={toggleTaxRule}
        fields={TAX_FIELDS}
        newValues={{ appliesTo: 'ALL' }}
        columns={[
          nameColumn,
          { label: 'Rate', render: (row) => `${row.ratePercent}%` },
          { label: 'Applies to', render: (row) => TAX_SCOPES[row.appliesTo] },
        ]}
        empty="No tax rules, so tax is 0."
      />
      <SetupList
        title="Price list"
        description="Services the front desk can add to a bill."
        addLabel="Add service"
        query={services}
        create={createService}
        update={updateService}
        toggle={toggleService}
        fields={SERVICE_FIELDS}
        columns={[nameColumn, { label: 'Price before tax', render: (row) => formatMoney(row.price) }]}
        empty="No services yet."
      />
    </Box>
  )
}

export default BillingSetupPage
