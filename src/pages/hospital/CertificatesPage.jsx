import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import CertificateSheet from '../../components/record/CertificateSheet.jsx'
import { CERTIFICATE_STATUS, certificateName, statusOf } from '../../constants/certificate.js'
import { REASON_FIELDS } from '../../constants/record.js'
import { patientPath } from '../../constants/routes.js'
import { certificatePaper } from '../../helper/certificatePaper.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCancelCertificate, useCertificates, useCheckCertificate, useOpenCertificate } from '../../hooks/useMaternity.js'
import { usePaper } from '../../hooks/usePaper.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** Whether the paper counts: `[severity, words]` */
function judge({ cancelledAt, isOutdated, issuedBy }) {
  if (cancelledAt) return ['error', `Cancelled on ${formatPastDay(cancelledAt)}. This paper no longer counts.`]
  if (isOutdated) return ['warning', `Genuine, but the record it was written from has changed since. Ask ${issuedBy} whether it is still right.`]
  return ['success', 'Genuine, and it still counts.']
}

/** What is known about the paper somebody holds, to compare with what stands on it. */
function Found({ certificate }) {
  const { certificateNo, patient, issuedBy, createdAt, mayRead } = certificate
  const [severity, verdict] = judge(certificate)
  return (
    <Alert severity={severity} sx={{ mt: 2 }}>
      <strong>{verdict}</strong>
      <br />
      Certificate {certificateNo} for {patient.name}, written by {issuedBy} on {formatPastDay(createdAt)}.
      <Box sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {mayRead ? certificatePaper(certificate).paragraphs.join('\n') : 'What it says is for doctors only. If the names or the day on the paper differ, it is not the hospital’s.'}
      </Box>
    </Alert>
  )
}

function CheckPaper() {
  const [code, setCode] = useState('')
  const check = useCheckCertificate()
  return (
    <Panel title="Check a paper" note="By the code at the foot of it">
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (code.trim()) check.mutate(code.trim())
        }}
        sx={{ display: 'flex', gap: 1 }}
      >
        <TextField
          label="Code"
          placeholder="K7QM-4XPA"
          size="small"
          fullWidth
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            check.reset()
          }}
          slotProps={{ htmlInput: { maxLength: 12, autoCapitalize: 'characters', autoComplete: 'off' } }}
        />
        <Button type="submit" variant="contained" loading={check.isPending}>Check</Button>
      </Box>
      {check.error && <Alert severity={check.error.status === 404 ? 'warning' : 'error'} sx={{ mt: 2 }}>{check.error.message}</Alert>}
      {check.data && <Found certificate={check.data} />}
    </Panel>
  )
}

/** Every certificate, the latest first. They are written on the patient's page, by a doctor. */
function CertificatesPage() {
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useCertificates({ page, ...(search && { search }) })
  const open = useOpenCertificate()
  const { paper, print } = usePaper()
  const { open: ask, ...dialogs } = useFormDialog({ cancel: useCancelCertificate() })
  const cancel = (row) =>
    ask('cancel', { title: `Cancel certificate ${row.certificateNo}?`, text: 'It stays on record, and prints with CANCELLED across it. From then on only doctors can open it.', fields: REASON_FIELDS, toPayload: (values) => ({ ...values, id: row.id }), submitLabel: 'Cancel certificate' })
  const openingId = open.isPending ? open.variables : null

  const columns = [
    { label: 'No.', nowrap: true, render: (row) => <strong>{row.certificateNo}</strong> },
    {
      label: 'Patient',
      render: ({ patient }) => (
        <>
          {patient.canOpen ? <Link component={RouterLink} to={patientPath(patient.id, 'certificates')} sx={{ fontWeight: 600 }}>{patient.name}</Link> : patient.name}
          <Typography variant="body2" color="textSecondary">No. {patient.patientNo}</Typography>
        </>
      ),
    },
    {
      label: 'Kind',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.5 }}>
          {row.mayRead ? certificateName(row) : <Typography component="span" color="textSecondary">For doctors only</Typography>}
          {statusOf(row) && <StatusChip status={statusOf(row)} meta={CERTIFICATE_STATUS} />}
        </Box>
      ),
    },
    { label: 'Written by', wide: true, render: (row) => row.issuedBy },
    { label: 'Written on', wide: true, nowrap: true, render: (row) => formatPastDay(row.createdAt) },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) =>
        row.mayRead && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
            <Button size="small" variant="outlined" loading={openingId === row.id} onClick={() => open.mutate(row.id, { onSuccess: (answer) => print(<CertificateSheet hospital={answer.hospital} certificate={answer.certificate} />) })}>
              Print
            </Button>
            {row.mayCancel && <Button size="small" color="inherit" onClick={() => cancel(row)}>Cancel</Button>}
          </Box>
        ),
    },
  ]

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <PageHeader title="Certificates" description="A doctor writes them on the patient’s page. The front desk prints those the doctor allows." />
        {open.error && <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => open.reset()}>{open.error.message}</Alert>}
        <Columns side={<CheckPaper />} sideFirst>
          <DataTable
            query={query}
            columns={columns}
            empty={search ? 'Nothing matches this search.' : 'No certificates written yet.'}
            onPageChange={setPage}
            toolbar={
              <TextField
                label="Search"
                placeholder="Patient or certificate number"
                size="small"
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                  setPage(1)
                }}
                sx={{ m: 2, width: 360, maxWidth: 'calc(100% - 32px)' }}
              />
            }
          />
        </Columns>
      </Box>
      <FormDialogs {...dialogs} />
      {paper}
    </>
  )
}

export default CertificatesPage
