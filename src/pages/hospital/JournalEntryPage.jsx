import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ActionRow from '../../components/common/ActionRow.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import EntryLines from '../../components/accounts/EntryLines.jsx'
import { ENTRY_KINDS, REASON_FIELDS } from '../../constants/accounts.js'
import { useCancelEntry, useEntry } from '../../hooks/useAccounts.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatDateTime } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

/** Something written by hand. It can be cancelled, never changed. */
function JournalEntryPage() {
  const { journalId } = useParams()
  const { data: entry, isPending, error } = useEntry(journalId)
  const dialogs = useFormDialog({ cancel: useCancelEntry() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const cancel = () =>
    dialogs.open('cancel', {
      title: `Cancel entry ${entry.entryNo}?`,
      text: 'It is taken back today, so a month you have already reported stays as it was. It stays here to be seen. Write it again if it was only wrong.',
      fields: REASON_FIELDS,
      toPayload: (values) => ({ id: entry.id, ...values }),
      submitLabel: 'Cancel entry',
    })

  return (
    <Box>
      <RecordHeader
        name={entry.memo}
        facts={[
          ['Entry', String(entry.entryNo)],
          ['Kind', ENTRY_KINDS[entry.kind]],
          ['Date', formatDay(entry.day)],
          ['Paid to or by', entry.party],
          ['Reference', entry.reference],
          ['Written by', `${entry.createdBy}, ${formatDateTime(entry.createdAt)}`],
        ]}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
        {entry.cancelledAt && (
          <Alert severity="warning">
            Cancelled by {entry.cancelledBy} on {formatDateTime(entry.cancelledAt)}: {entry.cancelReason}
          </Alert>
        )}
        <Panel title="What it did">
          <EntryLines withHeadings isNarrow lines={entry.lines} />
        </Panel>
        {!entry.cancelledAt && (
          <ActionRow>
            <Button variant="outlined" color="error" onClick={cancel}>Cancel entry</Button>
          </ActionRow>
        )}
      </Box>
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default JournalEntryPage
