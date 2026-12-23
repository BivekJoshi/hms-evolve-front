import AlertsPanel from './AlertsPanel.jsx'
import QueuePanel from './QueuePanel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { CLEANING_STATUS } from '../../constants/cleaning.js'
import { ROUTES, storeItemPath, storeRequestPath } from '../../constants/routes.js'
import { REQUEST_STATUS, URGENT } from '../../constants/store.js'
import { useCleaning } from '../../hooks/useCleaning.js'
import { useStoreAlerts, useStoreRequests } from '../../hooks/useStore.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** What the general store runs out of. */
export function StorePanel() {
  const query = useStoreAlerts()
  const data = query.data && {
    low: query.data.low.map(({ id, name, usable }) => ({ id, name, left: usable })),
    expiring: query.data.expiring.map(({ item, ...batch }) => ({ ...batch, thing: item })),
  }
  return <AlertsPanel title="General store" query={query} data={data} to={ROUTES.STORE} listName="General store" pathOf={storeItemPath} />
}

/** What wards and departments wait for. */
export function StoreRequestQueue() {
  const query = useStoreRequests({ list: 'OPEN', page: 1 }, { live: true })
  return (
    <QueuePanel
      title="Asked from the store"
      query={query}
      to={ROUTES.STORE_REQUESTS}
      empty="Nobody is waiting for things from the store."
      toRow={(row) => ({
        to: storeRequestPath(row.id),
        name: row.place,
        text: row.lines.map((line) => line.name).join(', '),
        end: row.isUrgent ? <StatusChip status="URGENT" meta={URGENT} /> : <StatusChip status={row.status} meta={REQUEST_STATUS} />,
      })}
    />
  )
}

/** For whoever cleans: what waits, wherever it is. */
export function CleaningQueue() {
  const query = useCleaning()
  const rows = (query.data ?? []).flatMap((ward) => ward.tasks.map((task) => ({ ...task, wardName: ward.name }))).sort((a, b) => b.isUrgent - a.isUrgent || a.id - b.id)
  return (
    <QueuePanel
      title="To clean"
      query={{ ...query, data: query.data && { rows, total: rows.length } }}
      to={ROUTES.CLEANING}
      empty="Nothing to clean."
      toRow={(row) => ({
        to: ROUTES.CLEANING,
        name: [row.place, row.wardName].filter(Boolean).join(', '),
        text: [`Since ${formatMoment(row.createdAt)}`, row.note].filter(Boolean).join(' · '),
        end: row.isUrgent ? <StatusChip status="URGENT" meta={URGENT} /> : <StatusChip status={row.status} meta={CLEANING_STATUS} />,
      })}
    />
  )
}
