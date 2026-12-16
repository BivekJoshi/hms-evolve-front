import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Columns from '../common/Columns.jsx'
import DataTable from '../common/DataTable.jsx'
import PageLoader from '../common/PageLoader.jsx'
import Panel from '../common/Panel.jsx'
import { CASH_NOTES } from '../../constants/accounts.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAddCashCount, useCashCounts } from '../../hooks/useAccounts.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const sayDifference = (difference) => (difference === 0 ? 'Right' : difference < 0 ? `${formatMoney(-difference)} missing` : `${formatMoney(difference)} too much`)

const columns = [
  { label: 'Counted', nowrap: true, render: (row) => <><Typography sx={{ fontWeight: 600 }}>{formatMoment(row.createdAt)}</Typography><Typography variant="body2" color="textSecondary">{row.createdBy}</Typography></> },
  { label: 'There should be', align: 'right', nowrap: true, render: (row) => signedMoney(row.expected) },
  { label: 'There was', align: 'right', nowrap: true, render: (row) => formatMoney(row.counted) },
  { label: 'Difference', nowrap: true, render: (row) => <Typography color={row.difference ? 'error' : undefined} sx={{ fontWeight: 600 }}>{sayDifference(row.difference)}</Typography> },
  { label: 'Note', render: (row) => row.note ?? '—' },
]

const EMPTY = { notes: {}, note: '' }

/** Count what is in the till, note by note. A difference goes into the books with the count. */
function CountForm({ expected, onSaved }) {
  const [{ notes, note }, setValues] = useState(EMPTY)
  const [requestKey, setRequestKey] = useState(newRequestKey)
  const save = useAddCashCount()
  const counted = CASH_NOTES.reduce((sum, worth) => sum + worth * (Number(notes[worth]) || 0), 0)
  const difference = (Math.round(counted * 100) - Math.round(expected * 100)) / 100
  const hasCounted = Object.values(notes).some((many) => many !== '')

  const handleSubmit = (event) => {
    event.preventDefault()
    save.mutate(
      { expected, notes: Object.fromEntries(Object.entries(notes).map(([worth, many]) => [worth, Number(many) || 0])), note, requestKey },
      {
        onSuccess: (response) => {
          setValues(EMPTY)
          setRequestKey(newRequestKey())
          onSaved(response.message)
        },
      },
    )
  }

  return (
    <Panel title="Count the cash" note={`There should be ${signedMoney(expected)}`}>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        {CASH_NOTES.map((worth) => (
          <Box key={worth} sx={{ display: 'grid', gridTemplateColumns: '72px 110px minmax(0, 1fr)', alignItems: 'center', gap: 1.5, py: 0.5 }}>
            <Typography component="label" htmlFor={`note-${worth}`} sx={{ fontWeight: 600, textAlign: 'right' }}>{worth} ×</Typography>
            <TextField
              id={`note-${worth}`}
              size="small"
              type="number"
              value={notes[worth] ?? ''}
              onChange={(event) => setValues((current) => ({ ...current, notes: { ...current.notes, [worth]: event.target.value } }))}
              slotProps={{ htmlInput: { min: 0, step: 1, inputMode: 'numeric' } }}
            />
            <Typography color="textSecondary" sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{Number(notes[worth]) > 0 && formatMoney(worth * Number(notes[worth]))}</Typography>
          </Box>
        ))}
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: `1px solid ${tokens.lineStrong}`, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography sx={{ fontWeight: 700 }}>Counted</Typography>
          <Typography sx={{ fontWeight: 700 }}>{formatMoney(counted)}</Typography>
        </Box>
        {hasCounted && <Typography color={difference ? 'error' : undefined} sx={{ textAlign: 'right', fontWeight: 600 }}>{sayDifference(difference)}</Typography>}
        {hasCounted && (
          <TextField
            fullWidth
            size="small"
            sx={{ mt: 1.5 }}
            label={difference ? 'Why is it different?' : 'Note'}
            required={difference !== 0}
            helperText={difference ? 'Or write that you don’t know' : undefined}
            value={note}
            onChange={(event) => setValues((current) => ({ ...current, note: event.target.value }))}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
        )}
        {save.isError && <Alert severity="error" sx={{ mt: 1.5 }}>{save.error.message}</Alert>}
        <Button type="submit" variant="contained" size="large" fullWidth loading={save.isPending} disabled={!hasCounted} sx={{ mt: 2 }}>Save count</Button>
      </Box>
    </Panel>
  )
}

/** The till: what there should be, counting it, and every count so far. */
function CashCounts({ params, onChange }) {
  const query = useCashCounts({ page: params.page ?? '1' })
  const [saved, setSaved] = useState('')

  if (query.isPending) return <PageLoader />
  if (query.error) return <Alert severity="error">{query.error.message}</Alert>
  return (
    <Columns sideFirst sideWidth="400px" side={<CountForm expected={query.data.expected} onSaved={setSaved} />}>
      {saved && <Alert severity="success" onClose={() => setSaved('')}>{saved}</Alert>}
      <DataTable query={query} columns={columns} empty="The cash hasn’t been counted yet. Once a day, when the desk closes, is usual." onPageChange={(page) => onChange({ page: String(page) })} />
    </Columns>
  )
}

export default CashCounts
