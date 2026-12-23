import { useState } from 'react'
import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import Figures from '../../components/common/Figures.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import PeriodPicker from '../../components/report/PeriodPicker.jsx'
import { fullName, MEDICINE_FORMS, STOCK_CHANGES } from '../../constants/pharmacy.js'
import { useRegister } from '../../hooks/useControlled.js'
import { formatPaperMoment, formatPaperPeriod, formatPastMoment, hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'When', nowrap: true, render: (row) => <OnPaper paper={formatPaperMoment(row.createdAt)}>{formatPastMoment(row.createdAt)}</OnPaper> },
  { label: 'What', render: (row) => <>{STOCK_CHANGES[row.change]}<Typography variant="body2" color="textSecondary">{[`Batch ${row.batchNo}`, row.reason].filter(Boolean).join(', ')}</Typography></> },
  {
    label: 'For',
    render: (row) =>
      row.patient ? (
        <>
          {row.patient.name} (no. {row.patient.patientNo})
          <Typography variant="body2" color="textSecondary">{[row.prescribedBy && `Prescribed by ${row.prescribedBy}`, row.receiverName && `taken by ${row.receiverName}${row.receiverIdNo ? `, ID ${row.receiverIdNo}` : ''}`].filter(Boolean).join(', ')}</Typography>
        </>
      ) : '—',
  },
  { label: 'In', align: 'right', render: (row) => (row.quantity > 0 ? row.quantity : '') },
  { label: 'Out', align: 'right', render: (row) => (row.quantity < 0 ? -row.quantity : '') },
  { label: 'Left', align: 'right', render: (row) => <Typography sx={{ fontWeight: 700 }}>{row.balance}</Typography> },
  { label: 'By', render: (row) => row.recordedBy },
  { label: 'Witness', render: (row) => row.witness ?? '—' },
]

/** The register of one controlled medicine, line by line, to read or to print. */
function RegisterPage() {
  const { medicineId } = useParams()
  const today = hospitalDay()
  const [period, setPeriod] = useState({ from: ownMonthOf(today).from, to: today })
  const query = useRegister(medicineId, period)
  const { data: register, isPending, error } = query

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { medicine, entries, opening, onShelf, from, to } = register
  const sum = (sign) => entries.reduce((total, entry) => total + (entry.quantity * sign > 0 ? entry.quantity * sign : 0), 0)

  return (
    <Box>
      <Box sx={{ display: 'none', '@media print': { display: 'block', mb: 2 } }}>
        <Typography sx={{ fontWeight: 700 }}>{register.hospital}</Typography>
        <Typography>Register of controlled medicines, {formatPaperPeriod(from, to)}</Typography>
      </Box>
      <PageHeader
        title={`Register: ${fullName(medicine)}`}
        description={MEDICINE_FORMS[medicine.form]}
        action={<Button variant="contained" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print register</Button>}
      />
      <Box sx={{ mb: 2.5, '@media print': { display: 'none' } }}>
        <PeriodPicker from={period.from} to={period.to} onChange={setPeriod} />
      </Box>
      {medicine.saleRule !== 'CONTROLLED' && <Alert severity="info" sx={{ mb: 2.5 }}>This medicine is not marked as controlled, so nothing new is written here.</Alert>}
      {register.isCut && <Alert severity="warning" sx={{ mb: 2.5 }}>Only the first {entries.length} lines are shown. Choose a shorter period.</Alert>}
      <Box sx={{ mb: 2.5 }}>
        <Figures items={[{ label: 'At the start', value: opening }, { label: 'Came in', value: sum(1) }, { label: 'Went out', value: sum(-1) }, { label: 'On the shelf now', value: onShelf }]} />
      </Box>
      <DataTable query={{ ...query, data: entries }} columns={columns} empty="Nothing changed in this period." />
    </Box>
  )
}

export default RegisterPage
