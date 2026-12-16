import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { fullName, HIGH_ALERT, MEDICINE_FIELDS, MEDICINE_FORMS, NEW_MEDICINE, SALE_RULES, TIME_CRITICAL, toMedicinePayload } from '../../constants/pharmacy.js'
import { medicinePath } from '../../constants/routes.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { useCreateMedicine, useMedicines, useStockAlerts } from '../../hooks/usePharmacy.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay } from '../../utils/hospitalTime.js'

function AlertList({ title, rows }) {
  return (
    <Panel title={`${title} (${rows.length})`}>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, maxHeight: 220, overflowY: 'auto', display: 'grid', gap: 0.75 }}>
        {rows.map(({ key, medicine, text, isBad }) => (
          <Box component="li" key={key} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            <Link component={RouterLink} to={medicinePath(medicine.id)} underline="hover">{fullName(medicine)}</Link>
            <Typography component="span" sx={{ fontSize: '0.9rem', color: isBad ? 'error.main' : 'text.secondary', whiteSpace: 'nowrap' }}>{text}</Typography>
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

/** Shown only when something needs attention. */
function StockAlerts() {
  const { data } = useStockAlerts()
  if (!data || (!data.low.length && !data.expiring.length)) return null
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mb: 3, alignItems: 'start' }}>
      {data.low.length > 0 && (
        <AlertList
          title="Running low"
          rows={data.low.map((medicine) => ({ key: medicine.id, medicine, text: medicine.available ? `${medicine.available} left` : 'None left', isBad: !medicine.available }))}
        />
      )}
      {data.expiring.length > 0 && (
        <AlertList
          title="Expired or expiring within 90 days"
          rows={data.expiring.map(({ id, medicine, quantity, expiresOn, isExpired }) => ({
            key: id,
            medicine,
            text: `${quantity} ${isExpired ? 'expired' : 'until'} ${formatDay(expiresOn)}`,
            isBad: isExpired,
          }))}
        />
      )}
    </Box>
  )
}

const columns = [
  {
    label: 'Medicine',
    render: (row) => (
      <>
        <Typography sx={{ fontWeight: 600, color: row.isActive ? undefined : 'text.secondary' }}>
          {fullName(row)}
          {!row.isActive && ' (turned off)'}
        </Typography>
        <Typography variant="body2" color="textSecondary">{[MEDICINE_FORMS[row.form], row.contains].filter(Boolean).join(' · ')}</Typography>
        {(row.isHighAlert || row.isTimeCritical) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {row.isHighAlert && <StatusChip status="YES" meta={HIGH_ALERT} />}
            {row.isTimeCritical && <StatusChip status="YES" meta={TIME_CRITICAL} />}
          </Box>
        )}
      </>
    ),
  },
  {
    label: 'In stock',
    render: (row) => <Typography sx={{ fontWeight: 700, color: row.available <= row.lowStockAt ? 'error.main' : undefined }}>{row.available}</Typography>,
  },
  { label: 'Price', nowrap: true, render: (row) => `${formatMoney(row.price)}${row.pricePrinted ? ' printed' : ''}` },
  { label: 'Who may buy', render: (row) => SALE_RULES[row.saleRule] },
  {
    label: 'Actions',
    align: 'right',
    render: (row) => (
      <Button size="small" variant="outlined" component={RouterLink} to={medicinePath(row.id)}>
        Open
      </Button>
    ),
  },
]

function MedicinesPage() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [page, setPage] = useState(1)
  const [adding, setAdding] = useState(false)
  const search = useDebouncedValue(text.trim())
  const query = useMedicines({ page, ...(search && { search }) })
  const create = useCreateMedicine()

  return (
    <Box>
      <PageHeader
        title="Medicines"
        action={
          <Button
            variant="contained"
            size="large"
            startIcon={<AddOutlined />}
            onClick={() => {
              create.reset()
              setAdding(true)
            }}
          >
            Add medicine
          </Button>
        }
      />
      <StockAlerts />
      <DataTable
        query={query}
        columns={columns}
        empty={search ? 'No medicine matches this search.' : 'No medicines yet.'}
        onPageChange={setPage}
        toolbar={
          <TextField
            label="Search"
            size="small"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setPage(1)
            }}
            sx={{ m: 2, width: 320, maxWidth: 'calc(100% - 32px)' }}
          />
        }
      />
      {adding && (
        <FormDialog
          title="Add a medicine"
          fields={MEDICINE_FIELDS}
          initialValues={NEW_MEDICINE}
          mutation={create}
          toPayload={toMedicinePayload}
          submitLabel="Add medicine"
          onClose={() => setAdding(false)}
          onSaved={({ medicine }) => navigate(medicinePath(medicine.id))} // next: its first delivery
        />
      )}
    </Box>
  )
}

export default MedicinesPage
