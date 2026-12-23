import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import DataTable from '../common/DataTable.jsx'
import PeriodPicker from '../report/PeriodPicker.jsx'
import EntryLines from './EntryLines.jsx'
import SourceName from './SourceName.jsx'
import { JOURNAL_GROUPS } from '../../constants/accounts.js'
import { useJournal, useJournalFile } from '../../hooks/useAccounts.js'
import { formatDay } from '../../utils/hospitalTime.js'

const columns = [
  { label: 'Day', nowrap: true, render: (row) => formatDay(row.day) },
  { label: 'What', render: (row) => <Box sx={{ minWidth: 140 }}><SourceName row={row} /></Box> },
  { label: 'Accounts, debit and credit', render: (row) => <EntryLines lines={row.lines} /> },
]

/** Everything in the books, newest first. Most of it writes itself. */
function Journal({ params, onChange }) {
  const { from, to, group = 'ALL', page = '1' } = params
  const query = useJournal({ from, to, group, page })
  const file = useJournalFile()
  const data = query.data && { ...query.data, rows: query.data.rows.map((row) => ({ ...row, id: `${row.source} ${row.sourceId}` })) }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
        <PeriodPicker from={from} to={to} onChange={(next) => onChange({ ...next, page: undefined })} />
        <TextField select size="small" label="Show" value={group} onChange={(event) => onChange({ group: event.target.value, page: undefined })} sx={{ minWidth: 210 }}>
          {Object.entries(JOURNAL_GROUPS).map(([key, label]) => (
            <MenuItem key={key} value={key}>{label}</MenuItem>
          ))}
        </TextField>
        <Button variant="outlined" startIcon={<DownloadOutlined />} loading={file.isPending} onClick={() => file.mutate({ from, to })} sx={{ ml: { md: 'auto' } }}>
          Download for Excel
        </Button>
      </Box>
      {file.isError && <Alert severity="error" onClose={file.reset}>{file.error.message}</Alert>}
      <DataTable query={{ ...query, data }} columns={columns} empty="Nothing in the books for these days." onPageChange={(next) => onChange({ page: String(next) })} />
    </Box>
  )
}

export default Journal
