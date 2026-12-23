import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { tokens } from '../../theme/tokens.js'

/** A 0 stands back, so that the eye finds what there is. An empty cell is something nobody can count. */
const numberSx = (cell, isTotal) => ({ color: cell === 0 ? tokens.slate : tokens.ink, fontWeight: isTotal && cell !== 0 ? 700 : 400 })

const cellSx = { px: 1, py: 0.875, textAlign: 'right', borderTop: `1px solid ${tokens.lineSoft}`, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }
// The names stay when a phone scrolls the numbers sideways.
const nameSx = { ...cellSx, pl: { xs: 2, md: 2.5 }, textAlign: 'left', whiteSpace: 'normal', overflowWrap: 'anywhere', position: 'sticky', left: 0, bgcolor: tokens.surface, minWidth: { xs: 144, sm: 200 }, maxWidth: { xs: 160, sm: 420 } }
const headSx = { bgcolor: tokens.wash, borderTop: `1px solid ${tokens.line}`, color: tokens.slate, fontSize: '0.8125rem', fontWeight: 600, whiteSpace: 'normal', verticalAlign: 'bottom', minWidth: 62, '&:last-of-type': { pr: { xs: 2, md: 2.5 } } }

/** One table of the monthly figures, as the backend words it (utils/figureTables.js there). What is counted stands below it. */
function FigureTable({ table: { title, lead, columns, rows, note, empty } }) {
  return (
    <Panel flush title={title}>
      {rows.length === 0 ? (
        <Typography color="textSecondary" sx={{ px: 2.5, py: 4, textAlign: 'center', borderTop: `1px solid ${tokens.lineSoft}` }}>{empty}</Typography>
      ) : (
        // Can be reached with the keyboard, which has no other way to scroll it.
        <Box role="region" aria-label={title} tabIndex={0} sx={{ overflowX: 'auto', '&:focus-visible': { outline: `2px solid ${tokens.lake}`, outlineOffset: -2 } }}>
          <Box component="table" sx={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.875rem' }}>
            <thead>
              <tr>
                <Box component="th" scope="col" sx={{ ...nameSx, ...headSx, minWidth: nameSx.minWidth, zIndex: 1 }}>{lead}</Box>
                {columns.map((column) => <Box component="th" scope="col" key={column} sx={{ ...cellSx, ...headSx }}>{column}</Box>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ name, kind, cells }, index) => {
                const isStrong = kind === 'TOTAL' || kind === 'GROUP'
                return (
                  <tr key={index}>
                    <Box component="th" scope="row" sx={{ ...nameSx, fontWeight: isStrong ? 700 : 400, ...(kind === 'SUB' && { pl: { xs: 3.5, md: 4.5 } }) }}>{name}</Box>
                    {cells ? (
                      cells.map((cell, column) => <Box component="td" key={column} sx={{ ...cellSx, ...numberSx(cell, isStrong || column === cells.length - 1), '&:last-of-type': { pr: { xs: 2, md: 2.5 } } }}>{cell}</Box>)
                    ) : (
                      <Box component="td" colSpan={columns.length} sx={cellSx} />
                    )}
                  </tr>
                )
              })}
            </tbody>
          </Box>
        </Box>
      )}
      {note && <Typography variant="body2" color="textSecondary" sx={{ px: { xs: 2, md: 2.5 }, py: 1.5, borderTop: `1px solid ${tokens.line}` }}>{note}</Typography>}
    </Panel>
  )
}

export default FigureTable
