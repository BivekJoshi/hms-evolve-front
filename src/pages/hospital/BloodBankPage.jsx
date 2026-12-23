import { useSearchParams } from 'react-router'
import PageHeader from '../../components/common/PageHeader.jsx'
import ListTabs from '../../components/common/ListTabs.jsx'
import { DonorsList, GroupsList, RequestsList, UnitsList } from '../../components/blood/BloodLists.jsx'
import StockTable from '../../components/blood/StockTable.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const VIEWS = {
  requests: { label: 'Requests', View: RequestsList },
  units: { label: 'Units', View: UnitsList },
  donors: { label: 'Donors', View: DonorsList },
  groups: { label: 'Patients’ groups', View: GroupsList },
  stock: { label: 'Stock', View: StockTable },
}

/** The laboratory works here. Everyone else who has to do with blood sees what is in stock. */
function BloodBankPage() {
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  if (!can('blood:work')) {
    return (
      <>
        <PageHeader title="Blood bank" description={can('blood:give') ? 'What is in stock. Blood for a patient is asked for and given on the patient’s page, under Blood.' : 'What is in stock.'} />
        <StockTable />
      </>
    )
  }
  const asked = searchParams.get('view')
  const view = Object.hasOwn(VIEWS, asked ?? '') ? asked : 'requests'
  const { View } = VIEWS[view]
  return (
    <>
      <PageHeader title="Blood bank" />
      <ListTabs lists={VIEWS} value={view} onChange={(next) => setSearchParams(next === 'requests' ? {} : { view: next }, { replace: true })} />
      <View key={view} />
    </>
  )
}

export default BloodBankPage
