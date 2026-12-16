import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { disposalFields, fullName, WRITE_OFF_KINDS, WRITE_OFF_STATUS } from '../../constants/pharmacy.js'
import { batchPatientsPath, medicinePath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useApproveWriteOff, useRecordDisposal, useRefuseWriteOff, useWriteOffs } from '../../hooks/usePharmacy.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatMoment, hospitalDay } from '../../utils/hospitalTime.js'

const EMPTY = { WAITING: 'Nothing waits for you. To write something off, open the medicine and choose its batch.', TO_DISPOSE: 'Nothing is left to destroy or send back.', ALL: 'Nothing was written off yet.' }

/** What came of it, in one or two lines. */
function Outcome({ row }) {
  const { status, decidedBy, decidedAt, refuseReason, disposal } = row
  return (
    <>
      <StatusChip status={status} meta={WRITE_OFF_STATUS} />
      {decidedAt && (
        <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
          {decidedBy ? `${decidedBy}, ${formatDay(decidedAt)}` : `${formatDay(decidedAt)}, nobody else could approve it`}
          {refuseReason && `: ${refuseReason}`}
        </Typography>
      )}
      {disposal && <Typography variant="body2">{[`${formatDay(disposal.day)}: ${disposal.how}`, disposal.certificateNo && `no. ${disposal.certificateNo}`].filter(Boolean).join(', ')}</Typography>}
    </>
  )
}

/** Medicines put aside: approved by a second person, then destroyed or sent back. */
function WriteOffsPage() {
  const { can } = useAuth()
  const [tab, setTab] = useState('WAITING')
  const [page, setPage] = useState(1)
  const query = useWriteOffs({ list: tab, page })
  const approve = useApproveWriteOff()
  const dialogs = useFormDialog({ refuse: useRefuseWriteOff(), dispose: useRecordDisposal() })
  const list = query.data?.list ?? tab
  const counts = query.data?.counts ?? {}
  const label = (name, count) => (count ? `${name} (${count})` : name)

  const refuse = (row) =>
    dialogs.open('refuse', {
      title: 'Put them back on the shelf?',
      text: `${row.quantity} ${fullName(row.medicine)} can be given out again.`,
      fields: [{ name: 'reason', label: 'Reason', required: true, full: true }],
      toPayload: (values) => ({ id: row.id, ...values }),
      submitLabel: 'Put back',
    })
  const dispose = (row) =>
    dialogs.open('dispose', {
      title: row.kind === 'SENT_BACK' ? 'Picked up by the supplier' : 'Destroyed',
      text: `${row.quantity} ${fullName(row.medicine)}, batch ${row.batchNo}.`,
      fields: disposalFields(row.kind),
      initialValues: { day: hospitalDay() },
      toPayload: (values) => ({ id: row.id, ...values }),
      submitLabel: 'Save',
    })

  const columns = [
    {
      label: 'Medicine',
      render: (row) => (
        <>
          <Link component={RouterLink} to={medicinePath(row.medicine.id)} sx={{ fontWeight: 600 }}>{fullName(row.medicine)}</Link>
          <Typography variant="body2" color="textSecondary">Batch {row.batchNo}, expires {formatDay(row.expiresOn)}</Typography>
        </>
      ),
    },
    { label: 'How many', align: 'right', render: (row) => <><Typography sx={{ fontWeight: 700 }}>{row.quantity}</Typography>{row.value > 0 && <Typography variant="body2" color="textSecondary" noWrap>{formatMoney(row.value)}</Typography>}</> },
    { label: 'What happened', render: (row) => <>{WRITE_OFF_KINDS[row.kind]}<Typography variant="body2" color="textSecondary" sx={{ overflowWrap: 'anywhere' }}>{row.reason}</Typography></> },
    { label: 'Put aside', render: (row) => <><Typography component="span" noWrap>{row.createdBy}</Typography><Typography variant="body2" color="textSecondary">{formatMoment(row.createdAt)}{row.status === 'WAITING' && !row.canApprove && '. A colleague approves it'}</Typography></> },
    ...(list === 'WAITING' ? [] : [{ label: 'Result', render: (row) => <Outcome row={row} /> }]),
    {
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Box sx={{ display: 'inline-flex', justifyContent: 'flex-end', gap: 1 }}>
          {row.status === 'WAITING' && <Button size="small" color="inherit" onClick={() => refuse(row)}>Put back</Button>}
          {row.canApprove && <Button size="small" variant="contained" loading={approve.isPending && approve.variables?.id === row.id} onClick={() => approve.mutate({ id: row.id }, { onSuccess: ({ message }) => dialogs.setNotice(message) })}>Approve</Button>}
          {row.isToDispose && <Button size="small" variant="outlined" onClick={() => dispose(row)}>{row.kind === 'SENT_BACK' ? 'Picked up' : 'Destroyed'}</Button>}
          {row.kind === 'RECALLED' && can('pharmacy:dispense') && <Button size="small" component={RouterLink} to={batchPatientsPath(row.batchId)}>Who got it</Button>}
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader title="Write-offs" description="What is put aside is not given out. It leaves the stock once someone else approves it." />
      {approve.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={approve.reset}>{approve.error.message}</Alert>}
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setTab(next)
          setPage(1)
        }}
        variant="scrollable"
        sx={{ mb: 2.5 }}
      >
        <Tab value="WAITING" label={label('To approve', counts.WAITING)} />
        <Tab value="TO_DISPOSE" label={label('To destroy or send back', counts.TO_DISPOSE)} />
        <Tab value="ALL" label="All" />
      </Tabs>
      <DataTable query={query} columns={columns} empty={EMPTY[list]} onPageChange={setPage} />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WriteOffsPage
