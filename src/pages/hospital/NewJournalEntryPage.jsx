import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import ActionRow from '../../components/common/ActionRow.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import { ACCOUNT_TYPES } from '../../constants/accounts.js'
import { entryPath } from '../../constants/routes.js'
import DateField from '../../form/DateField.jsx'
import { newRequestKey } from '../../helper/billMath.js'
import { useAccounts, useAddEntry } from '../../hooks/useAccounts.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

const KINDS = {
  OPENING: {
    title: 'Opening balances',
    description: 'What the hospital had and owed on the day it began using this app. Medicines, suppliers, deposits and salaries come from their own pages.',
    memo: 'Opening balances',
    columns: [['amount', 'Amount (NPR)']],
  },
  GENERAL: {
    title: 'Journal entry',
    description: 'For whatever the short forms don’t fit, such as a loan repayment with interest, or wear on equipment. Debits and credits must be equal.',
    memo: '',
    columns: [['debit', 'Debit (NPR)'], ['credit', 'Credit (NPR)']],
  },
}

const newLine = (account = null) => ({ key: newRequestKey(), account, amount: '', debit: '', credit: '' })
const paisa = (value) => Math.round((Number(value) || 0) * 100)
const addUp = (lines, name) => lines.reduce((sum, line) => sum + paisa(line[name]), 0) / 100

/** Several accounts at once. An opening balance starts with those most hospitals have. */
function EntryForm({ kind, accounts }) {
  const { title, description, memo: usualMemo, columns } = KINDS[kind]
  const isOpening = kind === 'OPENING'
  const choices = accounts.filter((account) => account.isActive && !account.isFollowed && (!isOpening || (!['INCOME', 'EXPENSE'].includes(account.type) && account.role !== 'OPENING')))
  const [lines, setLines] = useState(() => (isOpening ? choices.map(newLine) : [newLine(), newLine()]))
  const [details, setDetails] = useState({ day: hospitalDay(), memo: usualMemo, reference: '' })
  const [problem, setProblem] = useState('')
  const [requestKey] = useState(newRequestKey)
  const add = useAddEntry()

  const isFilled = (line) => columns.some(([name]) => Number(line[name]) > 0)
  const filled = lines.filter(isFilled)
  const change = (key, values) => setLines((current) => current.map((line) => (line.key === key ? { ...line, ...values } : line)))
  const setDetail = (event) => {
    const { name, value } = event.target
    setDetails((current) => ({ ...current, [name]: value }))
  }

  const has = addUp(filled.filter((line) => line.account?.type === 'ASSET'), 'amount')
  const owes = addUp(filled.filter((line) => line.account && line.account.type !== 'ASSET'), 'amount')
  const [debit, credit] = [addUp(filled, 'debit'), addUp(filled, 'credit')]
  const difference = (paisa(debit) - paisa(credit)) / 100

  const handleSubmit = () => {
    const missing = !filled.length
      ? 'Enter at least one amount.'
      : filled.some((line) => !line.account)
        ? 'Choose an account on every line.'
        : !details.memo.trim()
          ? 'Write what it is for.'
          : !isOpening && difference
            ? `The two sides differ by ${formatMoney(Math.abs(difference))}.`
            : ''
    setProblem(missing)
    if (missing) return
    add.mutate({ kind, requestKey, ...details, lines: filled.map(({ account, ...line }) => ({ accountId: account.id, ...Object.fromEntries(columns.map(([name]) => [name, Number(line[name]) || 0])) })) })
  }

  if (add.isSuccess) return <Navigate to={entryPath(add.data.entry.id)} replace />

  return (
    <Box>
      <UnsavedGuard hasChanges={filled.length > 0} />
      <PageHeader title={title} description={description} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
        <Panel title="Details">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '200px minmax(0, 2fr) minmax(0, 1fr)' }, gap: 2, pt: 0.5 }}>
            <DateField label="Date" required value={details.day} onChange={(day) => setDetails((current) => ({ ...current, day }))} max={hospitalDay()} />
            <TextField name="memo" label="What it is for" required value={details.memo} onChange={setDetail} slotProps={{ htmlInput: { maxLength: 255 } }} />
            <TextField name="reference" label="Reference" value={details.reference} onChange={setDetail} slotProps={{ htmlInput: { maxLength: 100 } }} />
          </Box>
        </Panel>
        <Panel title="Accounts" action={<Button startIcon={<AddOutlined />} onClick={() => setLines((current) => [...current, newLine()])}>Add a line</Button>}>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {lines.map((line) => (
              <Box component="li" key={line.key} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
                <Autocomplete
                  size="small"
                  sx={{ flex: '1 1 260px', minWidth: 0 }}
                  options={choices}
                  value={line.account}
                  groupBy={(account) => ACCOUNT_TYPES[account.type].note}
                  getOptionLabel={(account) => account.name}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  onChange={(event, account) => change(line.key, { account })}
                  renderInput={(props) => <TextField {...props} label="Account" />}
                />
                {columns.map(([name, label]) => (
                  <TextField
                    key={name}
                    size="small"
                    type="number"
                    label={label}
                    value={line[name]}
                    // A line is on one side: typing on one empties the other.
                    onChange={(event) => change(line.key, { debit: '', credit: '', [name]: event.target.value })}
                    sx={{ flex: { xs: '1 1 120px', md: '0 0 170px' } }}
                    slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                  />
                ))}
                <IconButton aria-label={`Remove ${line.account?.name ?? 'line'}`} onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))} disabled={lines.length === 1}>
                  <DeleteOutlined />
                </IconButton>
              </Box>
            ))}
          </Box>
          <Box sx={{ pt: 1.5, borderTop: `1px solid ${tokens.lineStrong}`, textAlign: 'right' }}>
            {isOpening ? (
              <>
                <Typography>It has {formatMoney(has)} and owes {formatMoney(owes)}</Typography>
                <Typography sx={{ fontWeight: 700 }}>The difference, {signedMoney((paisa(has) - paisa(owes)) / 100)}, belongs to the owners</Typography>
              </>
            ) : (
              <>
                <Typography>Debit {formatMoney(debit)}, credit {formatMoney(credit)}</Typography>
                <Typography sx={{ fontWeight: 700 }} color={difference ? 'error' : undefined}>{difference ? `They differ by ${formatMoney(Math.abs(difference))}` : 'The two sides are equal'}</Typography>
              </>
            )}
          </Box>
        </Panel>
        <ActionRow>
          {(problem || add.isError) && <Alert severity="error">{problem || add.error.message}</Alert>}
          <Button variant="contained" size="large" loading={add.isPending} onClick={handleSubmit}>Save entry</Button>
        </ActionRow>
      </Box>
    </Box>
  )
}

function NewJournalEntryPage() {
  const [searchParams] = useSearchParams()
  const { data: accounts, isPending, error } = useAccounts()
  const kind = searchParams.get('kind') === 'OPENING' ? 'OPENING' : 'GENERAL'
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return <EntryForm key={kind} kind={kind} accounts={accounts} />
}

export default NewJournalEntryPage
