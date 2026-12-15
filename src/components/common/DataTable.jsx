import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import PageLoader from './PageLoader.jsx'
import { tokens } from '../../theme/tokens.js'

/**
 * A list with its loading, error and empty states.
 *
 * `query` is the react-query result. Its data is the rows, or a page of them as
 * the backend sends it (`{ rows, total, page, pageSize }`): then pass
 * `onPageChange(page)`. `columns` are `{ label, render(row), align?, nowrap? }`.
 * `toolbar` sits above the rows.
 */
function DataTable({ query, columns, empty, toolbar, onPageChange }) {
  const { data, isPending, error } = query
  const rows = Array.isArray(data) ? data : (data?.rows ?? [])

  return (
    <Paper variant="outlined" sx={{ borderColor: tokens.line, borderRadius: 3, overflow: 'hidden' }}>
      {toolbar && <Box sx={{ borderBottom: `1px solid ${tokens.line}` }}>{toolbar}</Box>}
      {isPending && <PageLoader />}
      {error && <Alert severity="error" sx={{ m: 2 }}>{error.message}</Alert>}
      {!isPending && !error && rows.length === 0 && (
        <Typography color="text.secondary" sx={{ px: 3, py: 6, textAlign: 'center' }}>
          {empty}
        </Typography>
      )}

      {rows.length > 0 && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.label} align={column.align}>
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} hover>
                  {columns.map((column) => (
                    <TableCell key={column.label} align={column.align} sx={{ whiteSpace: column.nowrap ? 'nowrap' : undefined }}>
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
