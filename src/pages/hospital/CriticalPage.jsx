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
import StatusChip from '../../components/common/StatusChip.jsx'
import { CRITICAL_STATUS } from '../../constants/labSafety.js'
import { noticePath } from '../../helper/noticePath.js'
import { useAnswerCritical, useCritical } from '../../hooks/useLabSafety.js'
import { labOrderPath } from '../../constants/routes.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const phoneLink = (phone) => <Link href={`tel:${phone}`} underline="hover" sx={{ whiteSpace: 'nowrap' }}>{phone}</Link>

/** Results a doctor has to hear of at once. The lab phones when nobody answers in the app. */
function CriticalPage() {
  const [tab, setTab] = useState('OPEN')
  const [page, setPage] = useState(1)
  const { openAnswer, dialogs, isDoctor } = useAnswerCritical()
  const query = useCritical({ list: tab, page })
  const list = query.data?.list ?? tab // while the other list loads, the rows are still this one's

  const columns = [
    {
      label: 'Patient',
      render: ({ patient, bed, ...row }) => (
        <>
          {/* A doctor may see the result of a patient whose record isn't theirs to open. */}
          {row.canOpen ? <Link component={RouterLink} to={isDoctor ? noticePath(row) : labOrderPath(row.orderId)} sx={{ fontWeight: 600 }}>{patient.name}</Link> : <Typography sx={{ fontWeight: 600 }}>{patient.name}</Typography>}
          <Typography variant="body2" color="textSecondary">{bed ? `${bed.wardName}, bed ${bed.bedName}` : patient.phone ? phoneLink(patient.phone) : 'No number'}</Typography>
        </>
      ),
    },
    { label: 'Result', render: (row) => <Typography sx={{ fontWeight: 700, color: list === 'OPEN' ? 'error.main' : undefined }}>{row.summary}</Typography> },
    { label: 'Reported', nowrap: true, render: (row) => formatMoment(row.createdAt) },
    { label: 'Ordered by', render: ({ doctor }) => (doctor ? <>{doctor.name}{doctor.phone && <Typography variant="body2">{phoneLink(doctor.phone)}</Typography>}</> : 'Front desk: any doctor') },
    list === 'OPEN'
      ? { label: 'Actions', align: 'right', nowrap: true, render: (row) => <Button size="small" variant="contained" onClick={() => openAnswer(row)}>{isDoctor ? 'Confirm' : 'Write down call'}</Button> }
      : {
          label: 'Answer',
          render: (row) => (
            <>
              <StatusChip status={row.status} meta={CRITICAL_STATUS} />
              <Typography variant="body2">{[row.toldName, row.answer].filter(Boolean).join(': ')}</Typography>
              <Typography variant="body2" color="textSecondary">{row.answeredBy}, {formatMoment(row.answeredAt)}</Typography>
            </>
          ),
        },
  ]

  return (
    <Box>
      <PageHeader title="Critical results" description={isDoctor ? 'Say what you do about each one. After half an hour every doctor sees it.' : 'A doctor confirms these in the app. If nobody has yet, phone them and write it down here.'} />
      {!isDoctor && (
        <Tabs
          value={tab}
          onChange={(event, next) => {
            setTab(next)
            setPage(1)
          }}
          sx={{ mb: 2.5 }}
        >
          <Tab value="OPEN" label="Not answered" />
          <Tab value="ANSWERED" label="Answered" />
        </Tabs>
      )}
      <DataTable query={query} columns={columns} empty={list === 'OPEN' ? 'None is waiting.' : 'None yet.'} onPageChange={setPage} />
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default CriticalPage
