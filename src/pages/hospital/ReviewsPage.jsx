import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { REVIEW_FIELDS, REVIEW_KINDS, REVIEW_RESULTS } from '../../constants/pharmacy.js'
import { prescriptionPath } from '../../constants/routes.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useReviews, useWriteReview } from '../../hooks/usePharmacy.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** The medicines, as a way to the prescription where there is one. */
function Medicines({ row }) {
  const names = row.medicines.join(', ')
  if (row.kind !== 'PRESCRIBED') return <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{names}</Typography>
  return <Link component={RouterLink} to={prescriptionPath(row.id)} sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{names}</Link>
}

const shared = [
  {
    label: 'What',
    render: (row) => (
      <>
        <Typography variant="body2" color="textSecondary">{REVIEW_KINDS[row.kind]}</Typography>
        <Medicines row={row} />
        {row.difference && <Typography variant="body2">{row.difference > 0 ? `${row.difference} too many` : `${-row.difference} missing`}. {row.balance} on the register now</Typography>}
      </>
    ),
  },
  { label: 'Patient', render: (row) => (row.patient ? <>{row.patient.name}<Typography variant="body2" color="textSecondary">No. {row.patient.patientNo}</Typography></> : (row.customerName ?? '—')) },
  {
    label: 'Warning and answer',
    render: (row) => (
      <>
        {row.warnings?.map((warning) => <Typography key={warning} variant="body2" color="error">{warning}</Typography>)}
        <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{row.reason ? `“${row.reason}”` : 'No reason was written'}</Typography>
      </>
    ),
  },
  { label: 'By', wide: true, render: (row) => <>{row.by}<Typography variant="body2" color="textSecondary">{formatMoment(row.at)}</Typography></> },
]

/** Things done in spite of a warning, for a pharmacist to look at again. */
function ReviewsPage() {
  const [tab, setTab] = useState('OPEN')
  const [page, setPage] = useState(1)
  const query = useReviews({ list: tab, page })
  const dialogs = useFormDialog({ review: useWriteReview() })
  const list = query.data?.list ?? tab
  const open = query.data?.open

  const review = ({ kind, id, medicines, patient, warnings = [], reason }) =>
    dialogs.open('review', {
      title: REVIEW_KINDS[kind],
      text: [`${[medicines.join(', '), patient?.name].filter(Boolean).join(' for ')}.`, ...warnings.map((warning) => `${warning}.`), reason && `“${reason}”`].filter(Boolean).join(' '),
      fields: REVIEW_FIELDS,
      toPayload: (values) => ({ kind, id, ...values }),
      submitLabel: 'Save review',
    })

  const columns = [
    ...shared,
    list === 'OPEN'
      ? { label: 'Actions', align: 'right', render: (row) => (row.canReview ? <Button size="small" variant="outlined" onClick={() => review(row)}>Review</Button> : <Typography variant="body2" color="textSecondary">Another pharmacist reviews what you did</Typography>) }
      : {
          label: 'Review',
          render: (row) =>
            row.review && (
              <>
                <Typography sx={{ fontWeight: 600 }}>{REVIEW_RESULTS[row.review.result]}</Typography>
                {row.review.note && <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{row.review.note}</Typography>}
                <Typography variant="body2" color="textSecondary">{row.review.reviewedBy}, {formatMoment(row.review.createdAt)}</Typography>
              </>
            ),
        },
  ]

  return (
    <Box>
      <PageHeader title="To look at again" description="Medicines that were prescribed, given out or given on the ward in spite of a warning, and counts of controlled medicines that didn’t match." />
      <Tabs
        value={tab}
        onChange={(event, next) => {
          setTab(next)
          setPage(1)
        }}
        sx={{ mb: 2.5 }}
      >
        <Tab value="OPEN" label={open ? `To review (${open})` : 'To review'} />
        <Tab value="DONE" label="Reviewed" />
      </Tabs>
      <DataTable query={query} columns={columns} empty={list === 'OPEN' ? 'Nothing to review. Anything done in spite of a warning appears here.' : 'No reviews yet.'} onPageChange={setPage} />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default ReviewsPage
