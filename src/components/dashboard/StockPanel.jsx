import AlertsPanel from './AlertsPanel.jsx'
import { medicinePath, ROUTES } from '../../constants/routes.js'
import { useStockAlerts } from '../../hooks/usePharmacy.js'

const nameOf = ({ name, strength }) => [name, strength].filter(Boolean).join(' ')

const toAlerts = ({ low, expiring }) => ({
  low: low.map((medicine) => ({ id: medicine.id, name: nameOf(medicine), left: medicine.available })),
  expiring: expiring.map(({ medicine, ...batch }) => ({ ...batch, thing: { id: medicine.id, name: nameOf(medicine) } })),
})

function StockPanel() {
  const query = useStockAlerts()
  return <AlertsPanel title="Medicine stock" query={query} data={query.data && toAlerts(query.data)} to={ROUTES.MEDICINES} listName="Medicines" pathOf={medicinePath} />
}

export default StockPanel
