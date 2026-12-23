import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { COMPLAINT_ABOUT, COMPLAINT_FORMS, COMPLAINT_STATUS, COMPLAINT_STEPS, complaintStatus } from '../../constants/incident.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useComplaint, useWriteOnComplaint } from '../../hooks/useIncidents.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** One complaint or praise: what was said, what they were told, and how it ended. */
function ComplaintPage() {
  const { complaintId } = useParams()
  const { data: complaint, isPending, error } = useComplaint(complaintId)
  const dialogs = useFormDialog({ write: useWriteOnComplaint() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, isPraise, closedAt, canAnswer, entries, daysOpen, patient } = complaint
  const isAnswered = entries.some((entry) => entry.kind === 'ANSWER')
  const write = (kind) => dialogs.open('write', { ...COMPLAINT_FORMS[kind], toPayload: (values) => ({ id, kind, ...values }) })

  return (
    <>
      <RecordHeader
        name={`${COMPLAINT_ABOUT[complaint.about]}, no. ${complaint.complaintNo}`}
        status={<StatusChip status={complaintStatus(complaint)} meta={COMPLAINT_STATUS} />}
        facts={[
          ['Said by', complaint.fromName ?? 'Not said'],
          ['Phone', complaint.phone],
          ['Patient', patient && `${patient.name}, no. ${patient.patientNo}`],
          ['Department', complaint.department?.name],
          ['Staff', complaint.staff?.name],
          ['Taken by', `${complaint.takenBy}, ${formatMoment(complaint.createdAt)}`],
          [closedAt ? 'Was open' : 'Open for', !isPraise && `${daysOpen} ${daysOpen === 1 ? 'day' : 'days'}`],
        ]}
      />
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={
          <Panel title="What came of it">
            <EntryList empty="Nothing yet." items={entries.map((entry) => ({ id: entry.id, title: COMPLAINT_STEPS[entry.kind], lines: [entry.text], by: `${entry.writtenBy}, ${formatMoment(entry.createdAt)}` }))} />
          </Panel>
        }
      >
        {canAnswer && (
          <ActionRow>
            {!isPraise && !closedAt && <Button variant={isAnswered ? 'outlined' : 'contained'} onClick={() => write('ANSWER')}>Write what they were told</Button>}
            {!isPraise && !closedAt && isAnswered && <Button variant="contained" onClick={() => write('CLOSED')}>Close</Button>}
            {!closedAt && <Button variant="outlined" color="inherit" onClick={() => write('NOTE')}>Add a note</Button>}
            {closedAt && <Button variant="outlined" onClick={() => write('REOPENED')}>Open again</Button>}
          </ActionRow>
        )}
        <Panel title="What they said">
          <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{complaint.text}</Typography>
        </Panel>
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default ComplaintPage
