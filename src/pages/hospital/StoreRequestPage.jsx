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
import { storeItemPath } from '../../constants/routes.js'
import { lineFields, lineValues, readLines, RECEIVE_FIELDS, REFUSE_FIELDS, REQUEST_STATUS, URGENT } from '../../constants/store.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useChangeStoreRequest, useReceiveFromStore, useStoreRequest } from '../../hooks/useStore.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

const RECEIVED = { true: { label: 'Received', color: 'success' }, false: { label: 'On the way', color: 'warning' } }

/** One request to the general store: what was asked for, what was given, and whether it came. */
function StoreRequestPage() {
  const { storeRequestId } = useParams()
  const { can } = useAuth()
  const query = useStoreRequest(storeRequestId)
  const { data: request, isPending, error } = query
  const dialogs = useFormDialog({ change: useChangeStoreRequest(), receive: useReceiveFromStore() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, status, lines, handovers, canGive, canCancel } = request
  const isOpen = status === 'ASKED' || status === 'APPROVED'
  const hasSome = handovers.length > 0
  const most = (line) => (line.approved ?? line.asked) - line.given
  const missing = lines.filter((line) => most(line) > 0)

  const ask = (action, form) => dialogs.open('change', { fields: [], ...form, toPayload: (values) => ({ id, action, ...form.toPayload?.(values) }) })
  const approve = () =>
    ask('approve', {
      title: 'How much do they get?',
      fields: lineFields(lines, (line) => line.asked),
      initialValues: lineValues(lines, (line) => line.approved ?? line.asked),
      toPayload: (values) => ({ lines: readLines(lines, values) }),
      submitLabel: 'Approve',
    })
  const give = () => {
    const requestKey = newRequestKey()
    ask('give', {
      title: `Give out to ${request.place}`,
      text: 'What expires first is taken first.',
      fields: [
        ...lineFields(missing, most),
        { name: 'isLast', label: 'The rest is not coming', type: 'checkbox', full: true },
        { name: 'answer', label: 'Note for them', full: true, maxLength: 255 },
      ],
      initialValues: lineValues(missing, (line) => Math.min(most(line), line.inStore ?? 0)),
      toPayload: ({ isLast, answer, ...values }) => ({ requestKey, isLast, answer, lines: readLines(missing, values) }),
      submitLabel: 'Give out',
    })
  }
  const refuse = () => ask('refuse', { title: hasSome ? 'Give nothing more?' : 'Refuse this request?', fields: REFUSE_FIELDS, toPayload: (values) => values, submitLabel: hasSome ? 'Close request' : 'Refuse' })
  const cancel = () => ask('cancel', { title: 'Cancel this request?', text: 'The store has not given anything out for it yet.', submitLabel: 'Cancel request' })
  const receive = (handover) => dialogs.open('receive', { title: 'Has it come?', text: handover.things.map((thing) => `${thing.quantity} × ${thing.name}`).join(', '), fields: RECEIVE_FIELDS, toPayload: (values) => ({ id: handover.id, ...values }), submitLabel: 'It has come' })

  const columns = [
    {
      label: 'What',
      render: (row) => (
        <>
          {can('store:view') ? <Link component={RouterLink} to={storeItemPath(row.itemId)} sx={{ fontWeight: 600 }}>{row.name}</Link> : <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>}
          <Typography variant="body2" color="textSecondary">{row.unit}</Typography>
        </>
      ),
    },
    { label: 'Asked', align: 'right', render: (row) => row.asked },
    { label: 'Approved', align: 'right', wide: true, render: (row) => row.approved ?? '—' },
    { label: 'Given', align: 'right', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.given}</Typography> },
    ...(can('store:view') && isOpen ? [{ label: 'In the store', align: 'right', wide: true, render: (row) => <Typography color={row.inStore < most(row) ? 'error' : undefined}>{row.inStore}</Typography> }] : []),
  ]

  return (
    <>
      <RecordHeader
        name={`Request ${request.requestNo}`}
        status={
          <>
            <StatusChip status={status} meta={REQUEST_STATUS} />
            {request.isUrgent && isOpen && <StatusChip status="URGENT" meta={URGENT} />}
          </>
        }
        facts={[
          ['For', request.place],
          ['Asked by', request.askedBy.name],
          ['Asked', formatPastMoment(request.askedAt)],
          ['Answered by', request.decidedBy],
          ['Note', request.note],
          ['Answer', request.answer],
        ]}
        action={canCancel && <Button color="inherit" onClick={cancel}>Cancel request</Button>}
      />
      <Columns
        side={
          <Panel title="Given out">
            <EntryList
              empty={isOpen ? 'Nothing yet.' : 'Nothing was given.'}
              items={handovers.map((handover) => ({
                id: handover.id,
                title: formatPastMoment(handover.givenAt),
                chip: <StatusChip status={String(Boolean(handover.receivedAt))} meta={RECEIVED} />,
                lines: [...handover.things.map((thing) => `${thing.quantity} × ${thing.name}${thing.batchNo ? `, batch ${thing.batchNo}` : ''}`), handover.receivedNote && `Something was wrong: ${handover.receivedNote}`],
                by: [`Given by ${handover.givenBy}`, handover.receivedBy && `received by ${handover.receivedBy}, ${formatPastMoment(handover.receivedAt)}`].filter(Boolean).join(', '),
                action: handover.canReceive && <Button size="small" variant="contained" onClick={() => receive(handover)}>It has come</Button>,
              }))}
            />
          </Panel>
        }
      >
        {canGive && (
          <ActionRow>
            <Button variant="contained" onClick={give} disabled={missing.length === 0}>Give out</Button>
            {!hasSome && <Button variant="outlined" onClick={approve}>{status === 'ASKED' ? 'Approve' : 'Change what they get'}</Button>}
            <Button color="inherit" onClick={refuse}>{hasSome ? 'Give nothing more' : 'Refuse'}</Button>
          </ActionRow>
        )}
        <DataTable query={{ ...query, data: lines }} columns={columns} empty="" />
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default StoreRequestPage
