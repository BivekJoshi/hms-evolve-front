import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import PageHeader from '../../components/common/PageHeader.jsx'
import SetupList from '../../components/common/SetupList.jsx'
import { SERVICE_FIELDS, TAX_FIELDS, TAX_SCOPES } from '../../constants/billing.js'
import { useCreateService, useCreateTaxRule, useServices, useTaxRules, useUpdateService, useUpdateTaxRule } from '../../hooks/useBilling.js'
import { formatMoney } from '../../utils/format.js'

const EDIT_NOTE = 'Bills already made stay the same.'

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
        editNote={EDIT_NOTE}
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
        editNote={EDIT_NOTE}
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
