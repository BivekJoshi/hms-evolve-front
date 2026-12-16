import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SetupList from '../../components/common/SetupList.jsx'
import { IMAGING_KINDS, STUDY_FIELDS } from '../../constants/imaging.js'
import { useCreateStudy, useStudies, useUpdateStudy } from '../../hooks/useImaging.js'
import { formatMoney } from '../../utils/format.js'

const columns = [
  {
    label: 'Examination',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
        {row.preparation && <Typography variant="body2" color="textSecondary">{row.preparation}</Typography>}
      </>
    ),
  },
  { label: 'Kind', render: (row) => IMAGING_KINDS[row.kind] },
  { label: 'Price before tax', nowrap: true, render: (row) => formatMoney(row.price) },
]

/** The X-rays and scans the hospital does, with prices. */
function ImagingStudiesPage() {
  const studies = useStudies({ pageSize: 100 })
  const create = useCreateStudy()
  const update = useUpdateStudy()
  const toggle = useUpdateStudy()

  return (
    <Box>
      <SetupList
        isPage
        title="X-rays and scans"
        description="Doctors and the front desk order from this list."
        addLabel="Add examination"
        query={studies}
        create={create}
        update={update}
        toggle={toggle}
        fields={STUDY_FIELDS}
        newValues={{ kind: 'XRAY' }}
        editNote="Orders already made keep the name and price they had."
        columns={columns}
        empty="No examinations yet. Add the ones your hospital does."
      />
    </Box>
  )
}

export default ImagingStudiesPage
