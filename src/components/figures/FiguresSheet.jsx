import Box from '@mui/material/Box'
import GlobalStyles from '@mui/material/GlobalStyles'
import Letterhead from '../common/Letterhead.jsx'
import { formatPaperDay, formatPaperPeriod, hospitalDay } from '../../utils/hospitalTime.js'

const WIDE = 10 // columns: with as many, a table needs the paper on its side
const WIDE_WIDTH = '275mm' // A4 on its side inside its margins: browsers go on with the width of the first page
const SHORT = 24 // rows: up to here a table stays on one page

const cell = { border: '1px solid #999', px: '1.5mm', py: '0.8mm', textAlign: 'right', fontWeight: 400, fontVariantNumeric: 'tabular-nums' }
const nameCell = { ...cell, textAlign: 'left', overflowWrap: 'anywhere' }
const strong = { fontWeight: 700 }

/** The rows in bunches that stay together: a heading with what is below it, or one row. */
function bunches(rows) {
  const found = []
  for (const row of rows) {
    const last = found.at(-1)
    const isBelow = last?.[0].kind === 'GROUP' && (row.kind === 'SUB' || (row.kind === 'TOTAL' && row.name === 'All'))
    if (isBelow) last.push(row)
    else found.push([row])
  }
  return found
}

function PaperTable({ table: { title, lead, columns, rows, note, empty } }) {
  return (
    <Box sx={{ mb: '6mm', ...(rows.length <= SHORT && { breakInside: 'avoid' }) }}>
      {title && <Box component="h3" sx={{ m: 0, mb: '1.5mm', fontSize: '10.5pt', breakAfter: 'avoid' }}>{title}</Box>}
      {rows.length === 0 ? (
        <Box>{empty}</Box>
      ) : (
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '8.5pt', lineHeight: 1.3 }}>
          <thead>
            <tr>
              <Box component="th" scope="col" sx={{ ...nameCell, ...strong, width: '32%', verticalAlign: 'bottom' }}>{lead}</Box>
              {columns.map((column) => <Box component="th" scope="col" key={column} sx={{ ...cell, ...strong, verticalAlign: 'bottom', whiteSpace: column.includes(' ') ? 'normal' : 'nowrap' }}>{column}</Box>)}
            </tr>
          </thead>
          {bunches(rows).map((bunch, index) => (
            <Box component="tbody" key={index} sx={{ breakInside: bunch.length <= SHORT ? 'avoid' : 'auto' }}>
              {bunch.map(({ name, kind, cells }, row) => {
                const weight = kind === 'TOTAL' || kind === 'GROUP' ? strong : undefined
                return (
                  <Box component="tr" key={row} sx={{ breakInside: 'avoid' }}>
                    <Box component="th" scope="row" colSpan={cells ? 1 : columns.length + 1} sx={{ ...nameCell, ...weight, ...(kind === 'SUB' && { pl: '5mm' }) }}>{name}</Box>
                    {cells?.map((value, column) => <Box component="td" key={column} sx={{ ...cell, ...weight }}>{value}</Box>)}
                  </Box>
                )
              })}
            </Box>
          ))}
        </Box>
      )}
      {note && <Box sx={{ mt: '1mm', fontSize: '8pt', lineHeight: 1.35 }}>{note}</Box>}
    </Box>
  )
}

/** The figures of a month on paper, A4, for the hospital's file. The parts with wide tables lie on their side. */
function FiguresSheet({ figures: { hospital, month, remarks, sections, notes, byHand } }) {
  return (
    <Box component="article" aria-label="Monthly figures" sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '9.5pt', lineHeight: 1.45 }}>
      {/* Without the last one, a dark screen prints a black edge around the paper. */}
      <GlobalStyles styles={{ '@page': { size: 'A4', margin: '13mm' }, '@page wide': { size: 'A4 landscape', margin: '11mm' }, '@media print': { 'html:root:root': { colorScheme: 'light' } } }} />
      <Letterhead hospital={hospital} title={`Monthly figures, ${month.label}`} />
      <Box sx={{ mb: '6mm' }}>
        <Box>{formatPaperPeriod(month.from, month.to)}. Printed on {formatPaperDay(hospitalDay())}.</Box>
        {remarks.map((remark) => <Box key={remark} sx={strong}>{remark}</Box>)}
        {notes.map((line) => <Box key={line}>{line}</Box>)}
        <Box sx={{ mt: '2mm' }}>{byHand}</Box>
      </Box>
      {sections.map(({ key, title, tables: [first, ...others] }) => (
        <Box component="section" key={key} sx={[first, ...others].some((table) => table.columns.length >= WIDE) ? { page: 'wide', width: WIDE_WIDTH } : undefined}>
          {/* With its first table, so that no page ends with a heading. */}
          <Box sx={first.rows.length <= SHORT ? { breakInside: 'avoid' } : undefined}>
            <Box component="h2" sx={{ m: 0, mb: '2mm', fontSize: '13pt', breakAfter: 'avoid' }}>{title}</Box>
            <PaperTable table={first} />
          </Box>
          {others.map((table, index) => <PaperTable key={index} table={table} />)}
        </Box>
      ))}
    </Box>
  )
}

export default FiguresSheet
