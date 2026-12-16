import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/** The shape of the list while it loads, so the page doesn't jump when the rows arrive. */
function LoadingRows() {
  return (
    <Box role="status" aria-label="Loading" sx={{ px: 2.5, py: 1 }}>
      {[72, 58, 80, 64, 70].map((width) => (
        <Skeleton key={width} width={`${width}%`} height={44} />
      ))}
    </Box>
  )
}

/**
 * A list with its loading, error and empty states.
 *
 * `query` is the react-query result. Its data is the rows, or a page of them as
 * the backend sends it (`{ rows, total, page, pageSize }`): then pass
 * `onPageChange(page)`. `columns` are `{ label, render(row), align?, nowrap?, wide? }`;
 * a `wide` one is left out on a phone.
 * `toolbar` sits above the rows. Rows are told apart by `id`, or by `key` where ids repeat.
 */
function DataTable({ query, columns, empty, toolbar, onPageChange }) {
  const { data, isPending, error } = query
  const onPhone = columns.filter((column) => !column.wide).length
  const cell = (column) => ({ whiteSpace: column.nowrap ? 'nowrap' : undefined, display: column.wide ? { xs: 'none', sm: 'table-cell' } : undefined })
  const rows = Array.isArray(data) ? data : (data?.rows ?? [])

  return (
    <Paper variant="outlined" sx={{ borderColor: tokens.line, overflow: 'hidden' }}>
      {toolbar && <Box sx={{ borderBottom: `1px solid ${tokens.line}` }}>{toolbar}</Box>}
      {isPending && <LoadingRows />}
      {error && <Alert severity="error" sx={{ m: 2 }}>{error.message}</Alert>}
      {!isPending && !error && rows.length === 0 && (
        <Typography color="textSecondary" sx={{ px: 3, py: 7, textAlign: 'center' }}>
          {empty}
        </Typography>
      )}

      {rows.length > 0 && (
        <TableContainer>
          {/* On a phone the list scrolls sideways. Without a width its names would fold to one word a line. */}
          <Table sx={{ minWidth: { xs: onPhone * 120, sm: 0 } }}>
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.label} align={column.align} sx={cell(column)}>
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.key ?? row.id} hover>
                  {columns.map((column) => (
                    <TableCell key={column.label} align={column.align} sx={cell(column)}>
                      {column.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {onPageChange && data && data.total > data.pageSize && (
        <TablePagination
          component="div"
          count={data.total}
          page={data.page - 1}
          rowsPerPage={data.pageSize}
          rowsPerPageOptions={[data.pageSize]}
          onPageChange={(event, page) => onPageChange(page + 1)}
        />
      )}
    </Paper>
  )
}

export default DataTable
