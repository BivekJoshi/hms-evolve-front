import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import Panel from '../../components/common/Panel.jsx'
import BringInDialog from '../../components/lists/BringInDialog.jsx'
import { LIST_TEXTS } from '../../constants/lists.js'
import { useEmptyFile, useImports, useListFile, useLists } from '../../hooks/useLists.js'
import { formatDateTime } from '../../utils/format.js'

const number = (count) => count.toLocaleString('en')

/** One list, with its own requests: several can be fetched at once, each with its own button turning. */
function ListCard({ list, onBringIn }) {
  const file = useListFile()
  const emptyFile = useEmptyFile()
  const error = file.error ?? emptyFile.error
  return (
    <Panel title={list.title} note={list.count === 0 ? 'None yet' : `${number(list.count)} now`}>
      <Typography sx={{ mb: 2 }}>{LIST_TEXTS[list.key]}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" onClick={onBringIn}>Bring in</Button>
        <Button variant="outlined" color="inherit" loading={file.isPending} disabled={list.count === 0} onClick={() => file.mutate({ key: list.key })}>Take out as a file</Button>
        <Button color="inherit" loading={emptyFile.isPending} onClick={() => emptyFile.mutate({ key: list.key })}>Get an empty file</Button>
      </Box>
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error.message}</Alert>}
    </Panel>
  )
}

const COLUMNS = [
  { label: 'List', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.title}</Typography> },
  { label: 'File', render: (row) => <Typography sx={{ minWidth: 150, overflowWrap: 'anywhere' }}>{row.fileName}</Typography> },
  { label: 'Brought in', align: 'right', render: (row) => number(row.added) },
  { label: 'There already', align: 'right', wide: true, render: (row) => number(row.there) },
  { label: 'Wrong, left out', align: 'right', render: (row) => number(row.leftOut) },
  { label: 'By', wide: true, render: (row) => row.createdBy },
  { label: 'When', nowrap: true, render: (row) => formatDateTime(row.createdAt) },
]

/** Lists the hospital has already, brought in from a spreadsheet, and the same lists taken out. */
function ListsPage() {
  const [open, setOpen] = useState(null) // the key of the list being brought in
  const [page, setPage] = useState(1)
  const query = useLists()
  const imports = useImports({ page })
  const lists = query.data?.lists
  const { maxLines, maxMegabytes } = query.data ?? {}
  const chosen = lists?.find((list) => list.key === open)

  return (
    <Box>
      <PageHeader
        title="Bring in lists"
        description="From Excel, Google Sheets or another program. You see what a file would add before anything is saved. What is there already is left as it is."
      />
      {query.error && <Alert severity="error" sx={{ mb: 2.5 }}>{query.error.message}</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))', gap: 2.5, mb: 4 }}>
        {query.isPending && [1, 2, 3, 4].map((place) => <Skeleton key={place} variant="rounded" height={190} />)}
        {lists?.map((list) => <ListCard key={list.key} list={list} onBringIn={() => setOpen(list.key)} />)}
      </Box>
      <Alert severity="info" sx={{ mb: 4 }}>
        {maxLines && `A file you bring in can have up to ${number(maxLines)} lines and ${maxMegabytes} MB. `}
        A file taken out has what it says about your patients and your business in plain text. Keep it where only the right people can open it. Things that are turned off are not in it.
      </Alert>
      <Typography variant="h2" sx={{ mb: 1.5 }}>Brought in so far</Typography>
      <DataTable query={imports} columns={COLUMNS} empty="Nothing was brought in from a file yet." onPageChange={setPage} />
      {chosen && <BringInDialog list={chosen} limits={query.data} onClose={() => setOpen(null)} />}
    </Box>
  )
}

export default ListsPage
