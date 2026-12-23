import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { HARM, INCIDENT_KINDS, INCIDENT_STATUS, reportFields } from '../../constants/incident.js'
import { incidentPath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useIncidentOptions, useIncidents, useMyIncidents, useReportIncident } from '../../hooks/useIncidents.js'
import { formatMoment, toMoment } from '../../utils/hospitalTime.js'

const heading = (text) => <Typography variant="h3" component="h2" sx={{ px: 2.5, py: 2 }}>{text}</Typography>

/** Everybody who works here can say that something went wrong. The form tells them who will read it. */
function ReportIncidentPage() {
  const { can } = useAuth()
  const [page, setPage] = useState(1)
  const { data: options, error } = useIncidentOptions()
  const mine = useMyIncidents({ page })
  const isAdmin = can('incident:manage')
  const toLookInto = useIncidents({ list: 'LOOKING' })
  const dialogs = useFormDialog({ report: useReportIncident() })

  const report = () => {
    const requestKey = newRequestKey()
    const readers = options?.readers.map((reader) => reader.name).join(', ')
    dialogs.open('report', {
      title: 'Report an incident',
      text: `It is read by the hospital’s admins (${readers}) and whoever they ask to look into it. They do not see medical notes elsewhere, so write only what they need to know.`,
      fields: reportFields(options?.staff ?? []),
      toPayload: ({ happenedAt, staffId, ...values }) => ({ ...values, requestKey, happenedAt: toMoment(happenedAt), staffId: Number(staffId) || null }),
      submitLabel: 'Report',
    })
  }

  const columns = [
    { label: 'Incident', render: (row) => <><Typography sx={{ fontWeight: 600 }}>{INCIDENT_KINDS[row.kind]}, no. {row.incidentNo}</Typography><Typography variant="body2" color="textSecondary">{formatMoment(row.happenedAt)}, {row.place}</Typography></> },
    { label: 'What happened', wide: true, render: (row) => <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>{row.text}</Typography> },
    { label: 'What came of it', render: (row) => <><StatusChip status={row.status} meta={INCIDENT_STATUS} />{row.outcome && <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-line' }}>{row.outcome}</Typography>}</> },
  ]
  const askedColumns = [
    { label: 'Incident', render: (row) => <><Link component={RouterLink} to={incidentPath(row.id)} sx={{ fontWeight: 600 }}>{INCIDENT_KINDS[row.kind]}, no. {row.incidentNo}</Link><Typography variant="body2" color="textSecondary">{formatMoment(row.happenedAt)}, {row.place}</Typography></> },
    { label: 'How serious', render: (row) => <StatusChip status={row.harm} meta={HARM} /> },
  ]
  const hasAsked = !isAdmin && toLookInto.data?.rows.length > 0

  return (
    <>
      <PageHeader
        title="Report an incident"
        description="A fall, a wrong medicine, a needle injury, broken equipment, violence, or something that nearly went wrong. It is there to learn from, not to blame anyone."
        action={<Button variant="contained" size="large" onClick={report} disabled={!options}>Report an incident</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      {hasAsked && <Box sx={{ mb: 2.5 }}><DataTable query={toLookInto} columns={askedColumns} toolbar={heading('You were asked to look into')} /></Box>}
      <DataTable query={mine} columns={columns} toolbar={heading('What you reported')} empty="Nothing with your name. Reports without a name are not shown to anyone here." onPageChange={setPage} />
      <FormDialogs {...dialogs} />
    </>
  )
}

export default ReportIncidentPage
