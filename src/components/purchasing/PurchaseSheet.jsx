import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'
import { fullName, MEDICINE_FORMS } from '../../constants/pharmacy.js'
import { costOf } from '../../helper/billMath.js'
import { formatMoney, formatUnitCost } from '../../utils/format.js'
import { formatPaperDay } from '../../utils/hospitalTime.js'

const cell = { borderBottom: '1px solid #999', py: 0.75, px: 0.5, textAlign: 'left' }
const right = { ...cell, textAlign: 'right' }

/** The order as it goes to the supplier. Only on paper. */
function PurchaseSheet({ order }) {
  const { hospital, supplier } = order
  return (
    <Box component="article" aria-label="Purchase order" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.5 }}>
      <Letterhead hospital={hospital} title={`Purchase order ${order.orderNo}`} showPan />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, mb: 2.5 }}>
        <Box>
          <Box sx={{ fontWeight: 700 }}>{supplier.name}</Box>
          <Box>{[supplier.address, supplier.phone, supplier.panVat && `PAN/VAT ${supplier.panVat}`].filter(Boolean).join(' · ')}</Box>
        </Box>
        <Box>{formatPaperDay(order.createdAt)}</Box>
      </Box>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <Box component="th" sx={cell}>Medicine</Box>
            <Box component="th" sx={right}>Quantity</Box>
            <Box component="th" sx={right}>Price</Box>
            <Box component="th" sx={right}>Amount</Box>
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line) => (
            <tr key={line.id}>
              <Box component="td" sx={cell}>{fullName(line.medicine)}, {MEDICINE_FORMS[line.medicine.form].toLowerCase()}</Box>
              <Box component="td" sx={right}>{line.quantity}</Box>
              <Box component="td" sx={right}>{formatUnitCost(line.unitCost)}</Box>
              <Box component="td" sx={right}>{formatMoney(costOf(line))}</Box>
            </tr>
          ))}
        </tbody>
      </Box>
      <Box sx={{ textAlign: 'right', fontWeight: 700, mt: 1, px: 0.5 }}>Total {formatMoney(order.total)}</Box>
      {order.note && <Box sx={{ mt: 2 }}>{order.note}</Box>}
      <Box sx={{ mt: 7, ml: 'auto', width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center' }}>{order.createdBy}</Box>
    </Box>
  )
}

export default PurchaseSheet
