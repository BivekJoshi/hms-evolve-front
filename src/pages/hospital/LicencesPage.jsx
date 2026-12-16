import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { licenceUrl } from '../../api/licences.js'
import { END_LICENCE_FIELDS, LICENCE_ENDS, LICENCE_FIELDS, LICENCE_KINDS, LICENCE_STATE, RENEWAL_FIELDS } from '../../constants/licence.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddLicence, useEndLicence, useHospitalLicences, useRenewLicence } from '../../hooks/useLicences.js'
import { formatDay } from '../../utils/hospitalTime.js'

const shared = [
  {
    label: 'Licence',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{LICENCE_KINDS[row.kind]}</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ overflowWrap: 'anywhere' }}>
          No. {row.number}
          {row.hasFile && <>{' · '}<Link href={licenceUrl(row.id)} target="_blank" rel="noopener">Open scan</Link></>}
        </Typography>
      </>
    ),
  },
  { label: 'Given by', render: (row) => <>{row.authority}{row.note && <Typography variant="body2" color="textSecondary">{row.note}</Typography>}</> },
  { label: 'Given on', nowrap: true, render: (row) => formatDay(row.issuedOn) },
  { label: 'Valid until', nowrap: true, render: (row) => (row.expiresOn ? formatDay(row.expiresOn) : 'No end') },
]

const pastColumns = [
  ...shared,
  { label: 'What happened', render: (row) => <>{LICENCE_ENDS[row.endedAs]}, {formatDay(row.endedAt)}<Typography variant="body2" color="textSecondary">{[row.endNote, row.endedBy].filter(Boolean).join('. ')}</Typography></> },
]

/** The licences the hospital needs to work, soonest to run out first, and those before them. */
function LicencesPage() {
  const query = useHospitalLicences()
  const dialogs = useFormDialog({ add: useAddLicence(), renew: useRenewLicence(), end: useEndLicence() })
  const { current = [], past = [] } = query.data ?? {}

  const columns = [
    ...shared,
    { label: 'Status', render: (row) => <StatusChip status={row.state} meta={LICENCE_STATE} /> },
    {
      label: 'Actions',
      align: 'right',
      nowrap: true,
      render: (row) => (
        <Box sx={{ display: 'inline-flex', gap: 1 }}>
          <Button
            size="small"
            variant={row.state === 'VALID' ? 'outlined' : 'contained'}
            onClick={() =>
              dialogs.open('renew', {
                title: `Renew: ${LICENCE_KINDS[row.kind]}`,
                text: 'The licence you have now is kept below, with its dates.',
                fields: RENEWAL_FIELDS,
                initialValues: { number: row.number, authority: row.authority },
                toPayload: (values) => ({ id: row.id, ...values }),
                submitLabel: 'Renew',
              })
            }
          >
            Renew
          </Button>
          <Button
            size="small"
            color="inherit"
            onClick={() =>
              dialogs.open('end', {
                title: `Close: ${LICENCE_KINDS[row.kind]}, no. ${row.number}`,
                fields: END_LICENCE_FIELDS,
                toPayload: (values) => ({ id: row.id, ...values }),
                submitLabel: 'Close licence',
              })
            }
          >
            Close
          </Button>
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Licences"
        description="What your hospital needs to be allowed to work. You are warned two months before one runs out."
        action={
          <Button variant="contained" size="large" startIcon={<AddOutlined />} onClick={() => dialogs.open('add', { title: 'Add a licence', fields: LICENCE_FIELDS, submitLabel: 'Add licence' })}>
            Add licence
          </Button>
        }
      />
      <DataTable query={{ ...query, data: query.data && current }} columns={columns} empty="No licences yet. Add the hospital’s own licence first, then those of the pharmacy and the laboratory." />
      {past.length > 0 && (
        <>
          <Typography variant="h3" component="h2" sx={{ mt: 4, mb: 1.5 }}>Earlier licences</Typography>
          <DataTable query={{ ...query, data: past }} columns={pastColumns} empty="" />
        </>
      )}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default LicencesPage
