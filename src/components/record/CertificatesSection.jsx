import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CertificateSheet from './CertificateSheet.jsx'
import EntryList from './EntryList.jsx'
import Section from './Section.jsx'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { CERTIFICATE_STATUS, certificateFields, certificateName, certificatePayload, statusOf } from '../../constants/certificate.js'
import { BABY_SEXES } from '../../constants/maternity.js'
import { REASON_FIELDS } from '../../constants/record.js'
import { newRequestKey } from '../../helper/billMath.js'
import { certificatePaper, sayCode } from '../../helper/certificatePaper.js'
import { useOpenCertificate } from '../../hooks/useMaternity.js'
import { useSection, useSectionForms } from '../../hooks/useRecords.js'
import { formatPastDay, formatPastMoment, hospitalDay } from '../../utils/hospitalTime.js'

const nameBaby = ({ name, sex, bornAt }) => `${name ?? BABY_SEXES[sex]}, born ${formatPastMoment(bornAt)}`

/** What doctors certified about the patient. Whoever isn't a doctor sees which there are, and opens those they were allowed. */
function CertificatesSection({ record, onPrint }) {
  const { patient } = record
  const query = useSection(patient.id, 'certificates')
  const { ask, dialogs } = useSectionForms(patient.id, 'certificates')
  // Opened to print it, also here: that is what the audit log knows of it.
  const open = useOpenCertificate()
  const openingId = open.isPending ? open.variables : null

  const write = (canCertify) => {
    const requestKey = newRequestKey()
    const today = hospitalDay()
    const babies = canCertify.babies.map((baby) => ({ value: String(baby.id), label: nameBaby(baby) }))
    ask({
      title: 'Write a certificate',
      text: 'It can’t be changed afterwards. A wrong one is cancelled, and a new one written.',
      fields: certificateFields({ babies, death: canCertify.death }),
      initialValues: { fromDay: today, day: today, babyId: babies.length === 1 ? babies[0].value : '' },
      change: (values) => ({ part: 'certificates', values: { ...certificatePayload(values), requestKey } }),
      submitLabel: 'Write certificate',
    })
  }
  const cancel = (row) =>
    ask({ title: `Cancel certificate ${row.certificateNo}?`, text: 'It stays on record, and prints with CANCELLED across it. From then on only doctors can open it.', fields: REASON_FIELDS, change: (values) => ({ part: `certificates/${row.id}/cancel`, values }), submitLabel: 'Cancel certificate' })

  return (
    <Section query={query}>
      {({ rows, canCertify }) => (
        <Panel title="Certificates" action={canCertify && <Button variant="contained" onClick={() => write(canCertify)}>Write a certificate</Button>}>
          {open.error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => open.reset()}>{open.error.message}</Alert>}
          <EntryList
            empty="None written yet."
            items={rows.map((row) => ({
              id: row.id,
              isPast: Boolean(row.cancelledAt),
              title: `No. ${row.certificateNo}${row.mayRead ? `, ${certificateName(row)}` : ''}`,
              chip: statusOf(row) && <StatusChip status={statusOf(row)} meta={CERTIFICATE_STATUS} />,
              lines: row.paper
                ? [
                    ...certificatePaper(row).paragraphs,
                    row.cancelledAt && `Cancelled ${formatPastDay(row.cancelledAt)} by ${row.cancelledBy}: ${row.cancelReason}`,
                    row.isOutdated && !row.cancelledAt && 'The record it was written from has changed since. Check whether it is still right.',
                  ]
                : [!row.mayRead && 'Only the doctor can open it.'],
              by: [row.issuedBy, formatPastDay(row.createdAt), row.code && `code ${sayCode(row.code)}`, canCertify && (row.othersMayPrint ? 'others may print it' : 'doctors only')].filter(Boolean).join(' · '),
              action: row.mayRead && (
                <>
                  <Button size="small" variant="outlined" loading={openingId === row.id} onClick={() => open.mutate(row.id, { onSuccess: (answer) => onPrint(<CertificateSheet hospital={answer.hospital} certificate={answer.certificate} />) })}>Print</Button>
                  {row.mayCancel && <Button size="small" color="inherit" onClick={() => cancel(row)}>Cancel</Button>}
                </>
              ),
            }))}
          />
          <FormDialogs {...dialogs} />
        </Panel>
      )}
    </Section>
  )
}

export default CertificatesSection
