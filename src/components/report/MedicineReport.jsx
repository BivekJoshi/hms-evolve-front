import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Figures from '../common/Figures.jsx'
import DataTable from '../common/DataTable.jsx'
import { formatMoney } from '../../utils/format.js'

const columns = [
  { label: 'Medicine', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Given out', align: 'right', render: (row) => row.given },
  { label: 'Received', align: 'right', render: (row) => row.received },
  { label: 'Written off', align: 'right', render: (row) => row.writtenOff },
  {
    label: 'On the shelf now',
    align: 'right',
    render: (row) => (
      <>
        {row.onShelf}
        {row.expired > 0 && <Typography variant="body2" color="error">and {row.expired} expired</Typography>}
      </>
    ),
  },
  { label: 'Worth', align: 'right', nowrap: true, render: (row) => formatMoney(row.onShelf * row.price) },
]

/** What left the shelf in the period, and what is on it now. */
function MedicineReport({ data, onPageChange }) {
  const { totals } = data
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'Stock now, at selling price', value: formatMoney(totals.saleValue) },
          { label: 'What that stock cost', value: totals.cost === 0 && totals.withoutCost > 0 ? 'Not known' : formatMoney(totals.cost), note: totals.withoutCost > 0 ? `No cost was entered for ${totals.withoutCost} pieces` : undefined },
          { label: 'Expired, still on the shelf', value: formatMoney(totals.expiredValue), note: totals.expiredValue > 0 ? 'At selling price. Write it off under Medicines' : undefined },
        ]}
      />
      <DataTable query={{ data }} columns={columns} empty="No medicines yet." onPageChange={onPageChange} />
    </Box>
  )
}

export default MedicineReport
