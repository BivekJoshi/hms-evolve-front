import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { deliveryPath, storeRequestPath } from '../../constants/routes.js'
import { ADD_STOCK_FIELDS, RETURN_FIELDS, STOCK_ALERTS, stockAlertsOf, STORE_CATEGORIES, STORE_CHANGES, STORE_ITEM_FIELDS, THROW_AWAY_FIELDS } from '../../constants/store.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddStoreStock, useReturnToStore, useSaveStoreItem, useStoreItem, useThrowAwayStock } from '../../hooks/useStore.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatDay, formatPastMoment } from '../../utils/hospitalTime.js'

const describeBatch = ({ batchNo, expiresOn }) => [batchNo && `batch ${batchNo}`, expiresOn && `expires ${formatDay(expiresOn)}`].filter(Boolean).join(', ')

/** Where it came from or went to, as a link if this person may open it. */
function Where({ row, can }) {
  const { delivery, request, reason } = row
  return (
    <>
      {delivery && (can('purchase:view') ? <Link component={RouterLink} to={deliveryPath(delivery.id)}>Delivery {delivery.deliveryNo}, {delivery.supplier}</Link> : `Delivery ${delivery.deliveryNo}, ${delivery.supplier}`)}
      {request && <Link component={RouterLink} to={storeRequestPath(request.id)}>{request.place}, request {request.requestNo}</Link>}
      {reason && <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{reason}</Typography>}
      <Typography variant="body2" color="textSecondary">{[describeBatch(row), row.createdBy].filter(Boolean).join(' · ')}</Typography>
    </>
  )
}

/** One thing in the general store: what is on the shelf, and everything that changed it. */
function StoreItemPage() {
  const { storeItemId } = useParams()
  const { can } = useAuth()
  const query = useStoreItem(storeItemId)
  const { data: item, isPending, error } = query
  const toggle = useSaveStoreItem()
  const dialogs = useFormDialog({ save: useSaveStoreItem(), add: useAddStoreStock(), throwAway: useThrowAwayStock(), takeBack: useReturnToStore() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, unit, isActive, batches, movements } = item
  const canManage = can('store:manage')

  const ask = (name, form, target) => {
    const requestKey = newRequestKey()
    dialogs.open(name, { ...form, toPayload: (values) => ({ id: target, requestKey, ...values }) })
  }
  const addStock = () => ask('add', { title: 'Put in without an invoice', text: 'For things that came without a bill, or were there before. What a supplier brought is added as a delivery.', fields: ADD_STOCK_FIELDS, submitLabel: 'Put in' }, id)
  const throwAway = (batch) => ask('throwAway', { title: `Throw away ${item.name}`, text: [`${batch.quantity} there`, describeBatch(batch)].filter(Boolean).join(', '), fields: THROW_AWAY_FIELDS, submitLabel: 'Throw away' }, batch.id)
  const takeBack = (row) => ask('takeBack', { title: `${item.name} came back`, text: `Up to ${row.canReturn} given to ${row.request?.place ?? 'them'}.`, fields: RETURN_FIELDS, submitLabel: 'Put back' }, row.id)
  const change = () => dialogs.open('save', { title: 'Change the details', fields: STORE_ITEM_FIELDS, initialValues: item, toPayload: (values) => ({ id, ...values }), submitLabel: 'Save' })

  const columns = [
    {
      label: 'What',
      render: (row) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{STORE_CHANGES[row.change]}</Typography>
          <Typography variant="body2" color="textSecondary">{formatPastMoment(row.createdAt)}</Typography>
        </>
      ),
    },
    { label: 'Change', align: 'right', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.quantity > 0 ? `+${row.quantity}` : row.quantity === 0 ? 'Right' : `− ${-row.quantity}`}</Typography> },
    { label: 'Left in batch', align: 'right', wide: true, render: (row) => row.balance },
    { label: 'Worth', align: 'right', nowrap: true, wide: true, render: (row) => (row.value ? signedMoney(row.value) : '—') },
    { label: 'Details', render: (row) => <Where row={row} can={can} /> },
    ...(canManage && isActive && movements.some((row) => row.canReturn > 0) ? [{ label: 'Actions', align: 'right', nowrap: true, render: (row) => row.canReturn > 0 && <Button size="small" color="inherit" onClick={() => takeBack(row)}>Came back</Button> }] : []),
  ]

  return (
    <>
      <RecordHeader
        name={item.name}
        status={isActive ? stockAlertsOf(item).map((key) => <StatusChip key={key} status={key} meta={STOCK_ALERTS} />) : <StatusChip status="OFF" meta={{ OFF: { label: 'Not used any more', color: 'default' } }} />}
        facts={[
          ['In the store', `${item.usable} (${unit})`],
          item.expired > 0 && ['Expired', String(item.expired)],
          ['Keep at least', item.lowAt && String(item.lowAt)],
          ['Worth', formatMoney(item.value)],
          ['Category', STORE_CATEGORIES[item.category]],
          ['Where', item.place],
          ['Note', item.note],
        ]}
        action={canManage && <Button variant="outlined" color="inherit" onClick={change}>Change</Button>}
      />
      <Columns
        side={
          <Panel title="On the shelf" note="What expires first is given out first">
            <EntryList
              empty="None left."
              items={batches.map((batch) => ({
                id: batch.id,
                title: `${batch.quantity} (${unit})`,
                chip: batch.isExpired && <StatusChip status="EXPIRED" meta={STOCK_ALERTS} />,
                lines: [batch.batchNo && `Batch ${batch.batchNo}`, batch.expiresOn && `Expires ${formatDay(batch.expiresOn)}`],
                by: formatMoney(batch.value),
                action: canManage && <Button size="small" color="error" onClick={() => throwAway(batch)}>Throw away</Button>,
              }))}
            />
          </Panel>
        }
      >
        {canManage && (
          <ActionRow>
            {toggle.isError && <Alert severity="error" onClose={toggle.reset}>{toggle.error.message}</Alert>}
            {isActive && <Button variant="outlined" onClick={addStock}>Put in without an invoice</Button>}
            {(!isActive || batches.length === 0) && <Button color="inherit" loading={toggle.isPending} onClick={() => toggle.mutate({ id, isActive: !isActive })}>{isActive ? 'Not used any more' : 'Use again'}</Button>}
          </ActionRow>
        )}
        <DataTable
          query={{ ...query, data: movements }}
          columns={columns}
          empty="Nothing has come in or gone out yet."
          toolbar={<Typography variant="h3" component="h2" sx={{ px: 2.5, py: 2 }}>History</Typography>}
        />
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default StoreItemPage
