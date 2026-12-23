import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import { ROUTES } from '../../constants/routes.js'
import { STORE_CATEGORIES } from '../../constants/store.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useSaveCount, useShelf } from '../../hooks/useStore.js'
import { formatDay } from '../../utils/hospitalTime.js'

const MOST = 1000 // as many as the backend sends and takes at once
const isTyped = (entry) => entry !== undefined && entry.counted !== ''

/** The store against its shelves. What was right is kept too: it says when it was last counted. */
function StoreCountPage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState('')
  const [entries, setEntries] = useState({}) // batch id → { counted, expected, reason }
  const [requestKey, setRequestKey] = useState(newRequestKey)
  const [problem, setProblem] = useState('')
  const query = useShelf(category ? { category } : {})
  const save = useSaveCount()

  const batches = query.data ?? []
  const counted = batches.filter((batch) => isTyped(entries[batch.id]))
  const differs = (batch) => isTyped(entries[batch.id]) && Number(entries[batch.id].counted) !== batch.quantity
  // Something was given out between looking at the number and now: that isn't a difference.
  const isOld = (batch) => isTyped(entries[batch.id]) && entries[batch.id].expected !== batch.quantity
  const type = (batch, more) => setEntries((current) => ({ ...current, [batch.id]: { counted: '', reason: '', ...current[batch.id], ...more } }))

  const handleSave = () => {
    const old = counted.find(isOld)
    const bare = counted.find((batch) => differs(batch) && !entries[batch.id].reason.trim())
    const found = old ? `${old.item.name} changed while you counted. Count it again.` : bare ? `${bare.item.name}: say why the number is different.` : ''
    setProblem(found)
    if (found) return
    save.mutate(
      { requestKey, lines: counted.map(({ id }) => ({ batchId: id, counted: Number(entries[id].counted), expected: entries[id].expected, reason: entries[id].reason })) },
      { onSuccess: () => { setEntries({}); setRequestKey(newRequestKey()) } },
    )
  }

  const columns = [
    {
      label: 'Item',
      render: ({ item, batchNo, expiresOn }) => (
        <>
          <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{item.name}</Typography>
          <Typography variant="body2" color="textSecondary">{[item.place, batchNo && `batch ${batchNo}`, expiresOn && `expires ${formatDay(expiresOn)}`].filter(Boolean).join(' · ')}</Typography>
        </>
      ),
    },
    { label: 'Should be', align: 'right', render: (row) => <>{row.quantity}<Typography variant="body2" color="textSecondary">{row.item.unit}</Typography></> },
    {
      label: 'Counted',
      render: (row) => (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '110px minmax(0, 1fr)' }, gap: 1, minWidth: 130 }}>
          <TextField
            size="small"
            type="number"
            value={entries[row.id]?.counted ?? ''}
            error={isOld(row)}
            helperText={isOld(row) ? 'Changed meanwhile. Count again.' : undefined}
            onChange={(event) => type(row, { counted: event.target.value, expected: row.quantity })}
            slotProps={{ htmlInput: { min: 0, step: 1, inputMode: 'numeric', 'aria-label': `Counted: ${[row.item.name, row.batchNo].filter(Boolean).join(', batch ')}` } }}
          />
          {differs(row) && <TextField size="small" label="Why it is different" required value={entries[row.id]?.reason ?? ''} onChange={(event) => type(row, { reason: event.target.value })} slotProps={{ htmlInput: { maxLength: 255 } }} />}
        </Box>
      ),
    },
  ]

  return (
    <Box>
      <UnsavedGuard hasChanges={counted.length > 0} />
      <PageHeader title="Count the store" description="Enter what is really on the shelf. Leave blank what you did not count." />
      {batches.length >= MOST && <Alert severity="info" sx={{ mb: 2.5 }}>Only the first {MOST} are shown. Choose a category to count the rest.</Alert>}
      <DataTable
        query={query}
        columns={columns}
        empty="There is nothing on the shelves to count."
        toolbar={
          <TextField select label="Category" size="small" value={category} disabled={counted.length > 0} helperText={counted.length > 0 ? 'Save this count first' : undefined} onChange={(event) => setCategory(event.target.value)} sx={{ m: 2, width: 260, maxWidth: 'calc(100% - 32px)' }}>
            <MenuItem value="">All</MenuItem>
            {Object.entries(STORE_CATEGORIES).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
          </TextField>
        }
      />
      <Box sx={{ mt: 2.5 }}>
        <ActionRow>
          {(problem || save.isError) && <Alert severity="error">{problem || save.error.message}</Alert>}
          {save.isSuccess && counted.length === 0 && <Alert severity="success">{save.data.message}</Alert>}
          <Button variant="contained" size="large" onClick={handleSave} loading={save.isPending} disabled={counted.length === 0}>{counted.length ? `Save ${counted.length} counted` : 'Save the count'}</Button>
          <Button color="inherit" size="large" onClick={() => navigate(ROUTES.STORE)}>Back to the store</Button>
        </ActionRow>
      </Box>
    </Box>
  )
}

export default StoreCountPage
