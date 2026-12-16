import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { surgeryPath } from '../../constants/routes.js'
import { implantNumbers } from '../../constants/theatre.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useImplants } from '../../hooks/useTheatre.js'
import { formatDay } from '../../utils/hospitalTime.js'

const columns = [
  {
    label: 'Implant',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
        <Typography variant="body2" color="textSecondary">{[row.maker, row.productCode].filter(Boolean).join(' · ')}</Typography>
      </>
    ),
  },
  { label: 'Numbers', render: (row) => implantNumbers(row) ?? <Typography color="textSecondary">Not written down</Typography> },
  {
    label: 'Patient',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600 }}>{row.patient.name}</Typography>
        <Typography variant="body2" color="textSecondary">{[`No. ${row.patient.patientNo}`, row.patient.phone].filter(Boolean).join(' · ')}</Typography>
      </>
    ),
  },
  { label: 'Where', wide: true, render: (row) => row.place ?? '—' },
  {
    label: 'Operation',
    render: (row) => (
      <>
        {row.surgery.canOpen ? <Link component={RouterLink} to={surgeryPath(row.surgery.id)}>{row.surgery.operation}</Link> : row.surgery.operation}
        <Typography variant="body2" color="textSecondary">{[formatDay(row.surgery.begunAt), row.surgery.surgeon].join(', ')}</Typography>
      </>
    ),
  },
]

/** Who has which implant in them: for the day a maker calls one back. */
function ImplantsPage() {
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(text.trim())
  const query = useImplants({ page, ...(search && { search }) })

  return (
    <Box>
      <PageHeader title="Implants" description="When a maker calls an implant back, search for the batch or serial number to see who has it." />
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No implant matches this search.' : 'No implant was written down yet. They are added on the page of the operation.'}
        onPageChange={setPage}
        toolbar={
          <TextField
            label="Search"
            placeholder="Batch, serial number, name or maker"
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
    </Box>
  )
}

export default ImplantsPage
