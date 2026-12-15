import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import PageHeader from '../../components/common/PageHeader.jsx'
import SetupList from '../../components/common/SetupList.jsx'
import { CLAIMED_BY_SHORT, INSURER_FIELDS, INSURER_KINDS } from '../../constants/insurance.js'
import { useCreateInsurer, useInsurers, useSwitchInsurer, useUpdateInsurer } from '../../hooks/useInsurance.js'

const columns = [
  {
    label: 'Insurer',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
        <Typography variant="body2" color="text.secondary">{[INSURER_KINDS[row.kind], row.phone].filter(Boolean).join(' · ')}</Typography>
      </>
    ),
  },
  { label: 'Who claims', render: (row) => CLAIMED_BY_SHORT[row.claimedBy] },
  { label: 'Discount', nowrap: true, render: (row) => (row.discountPercent ? `${row.discountPercent}%` : 'None') },
  { label: "Patient's share", nowrap: true, render: (row) => (row.patientPercent === null ? 'Pays all first' : `${row.patientPercent}%`) },
]

/** The insurers this hospital works with, and the terms of each. */
function InsurersPage() {
  const insurers = useInsurers()
  const create = useCreateInsurer()
  const update = useUpdateInsurer()
  const toggle = useSwitchInsurer()

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <PageHeader title="Insurers" />
      <SetupList
        description="The front desk chooses from these when it records a patient's insurance. Claims are not made here yet. Until then you can set a discount for patients of each insurer."
        addLabel="Add insurer"
        query={insurers}
        create={create}
        update={update}
        toggle={toggle}
        fields={INSURER_FIELDS}
        newValues={{ claimedBy: 'HOSPITAL' }}
        editNote="This applies to every patient who has this insurer."
        columns={columns}
        empty="No insurers yet."
      />
    </Box>
  )
}

export default InsurersPage
