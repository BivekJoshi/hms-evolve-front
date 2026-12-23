import { billPath, deliveryPath, entryPath, payrollPath } from './routes.js'

// Mirrors the backend's config/accounts.js and services/hospital/{ledger,account,journalEntry,bookkeeping}.service.js.

export const BOOK_VIEWS = { overview: 'Overview', journal: 'Journal', statements: 'Statements', chart: 'Accounts', cash: 'Cash count', closing: 'Closing' }

/** `note` says it in plain words, for whoever isn't an accountant. */
export const ACCOUNT_TYPES = {
  ASSET: { label: 'Assets', one: 'Asset', note: 'What the hospital has' },
  LIABILITY: { label: 'Liabilities', one: 'Liability', note: 'What it owes' },
  EQUITY: { label: 'Equity', one: 'Equity', note: 'What belongs to its owners' },
  INCOME: { label: 'Income', one: 'Income', note: 'What it earns' },
  EXPENSE: { label: 'Expenses', one: 'Expense', note: 'What it spends' },
}

export const STATEMENTS = { 'income-statement': 'Income and expenses', 'balance-sheet': 'Balance sheet', 'trial-balance': 'Trial balance' }

/** What the journal can be narrowed to. */
export const JOURNAL_GROUPS = {
  ALL: 'Everything',
  BILLS: 'Bills and refunds',
  DEPOSITS: 'Deposits',
  SUPPLIERS: 'Deliveries and suppliers',
  STOCK: 'Medicine stock',
  STORE: 'General store',
  SALARIES: 'Salaries',
  CASH: 'Cash counts',
  ENTRIES: 'Written by hand',
}

const numbered = (label) => (no) => `${label} ${no}`
const named = (label) => () => label

/** What each entry is called, and the page it came from. */
const SOURCES = {
  BILL: { title: numbered('Bill'), path: billPath },
  REFUND: { title: numbered('Refund of bill') },
  DEPOSIT: { title: numbered('Deposit receipt') },
  STOCK_GIVEN: { title: named('Medicines given out this day') },
  STOCK_ADDED: { title: named('Stock put in by hand this day') },
  STOCK_LOST: { title: named('Stock lost or corrected this day') },
  STORE_GIVEN: { title: named('Store goods given out this day') },
  STORE_ADDED: { title: named('Store goods put in by hand this day') },
  STORE_LOST: { title: named('Store goods lost or corrected this day') },
  DELIVERY: { title: numbered('Delivery'), path: deliveryPath },
  SUPPLIER_PAYMENT: { title: named('Supplier paid or credited') },
  SUPPLIER_PAYMENT_CANCELLED: { title: named('Supplier payment cancelled') },
  PAYROLL: { title: numbered('Payroll'), path: payrollPath },
  PAYROLL_CANCELLED: { title: (no) => `Payroll ${no} cancelled`, path: payrollPath },
  SALARY: { title: (no) => `Salary paid, payroll ${no}` },
  SALARY_CANCELLED: { title: (no) => `Salary payment cancelled, payroll ${no}` },
  CASH_COUNT: { title: named('Cash counted') },
  ENTRY: { title: numbered('Entry'), path: entryPath },
  ENTRY_CANCELLED: { title: (no) => `Entry ${no} cancelled`, path: entryPath },
}

export const sourceTitle = ({ source, no }) => SOURCES[source].title(no)
export const sourcePath = ({ source, sourceId }) => SOURCES[source].path?.(sourceId)

export const ENTRY_KINDS = { EXPENSE: 'Expense', INCOME: 'Other income', TRANSFER: 'Money moved', OPENING: 'Opening balances', GENERAL: 'Journal entry' }

const accountOptions = (accounts) => accounts.map(({ id, name }) => ({ value: String(id), label: name }))
const isOpen = (account) => account.isActive && !account.isFollowed
const moneyAccounts = (accounts) => accounts.filter((account) => account.isMoney && account.isActive)

/** What money can be spent on or come from: the usual kind first, then debts, equipment and the owners. */
const reasonOptions = (accounts, type) => [
  ...accountOptions(accounts.filter((account) => isOpen(account) && account.type === type)),
  ...accounts
    .filter((account) => isOpen(account) && !account.isMoney && ['ASSET', 'LIABILITY', 'EQUITY'].includes(account.type) && account.role !== 'OPENING')
    .map(({ id, name, type: kind }) => ({ value: String(id), label: `${name} (${ACCOUNT_TYPES[kind].one.toLowerCase()})` })),
]

export const expenseFields = (accounts) => [
  { name: 'accountId', label: 'What for', type: 'select', required: true, full: true, options: reasonOptions(accounts, 'EXPENSE') },
  { name: 'amount', label: 'Amount (NPR)', type: 'number', min: 0, step: 0.01, required: true },
  { name: 'moneyAccountId', label: 'Paid from', type: 'select', required: true, options: accountOptions(moneyAccounts(accounts)) },
  { name: 'memo', label: 'Details', required: true, full: true, hint: 'For example, Electricity for November' },
  { name: 'party', label: 'Paid to' },
  { name: 'reference', label: 'Reference', hint: 'Invoice or cheque number' },
  { name: 'day', label: 'Date', type: 'date', required: true },
]

export const incomeFields = (accounts) => [
  { name: 'accountId', label: 'What it is', type: 'select', required: true, full: true, options: reasonOptions(accounts, 'INCOME') },
  { name: 'amount', label: 'Amount (NPR)', type: 'number', min: 0, step: 0.01, required: true },
  { name: 'moneyAccountId', label: 'Paid into', type: 'select', required: true, options: accountOptions(moneyAccounts(accounts)) },
  { name: 'memo', label: 'Details', required: true, full: true, hint: 'For example, Canteen rent for November' },
  { name: 'party', label: 'Paid by' },
  { name: 'reference', label: 'Reference' },
  { name: 'day', label: 'Date', type: 'date', required: true },
]

export const transferFields = (accounts) => [
  { name: 'fromAccountId', label: 'From', type: 'select', required: true, options: accountOptions(moneyAccounts(accounts)) },
  { name: 'toAccountId', label: 'To', type: 'select', required: true, options: accountOptions(moneyAccounts(accounts)) },
  { name: 'amount', label: 'Amount that left (NPR)', type: 'number', min: 0, step: 0.01, required: true },
  { name: 'charge', label: 'Of it, charged by the bank (NPR)', type: 'number', min: 0, step: 0.01 },
  { name: 'memo', label: 'Details', required: true, full: true, hint: 'For example, Cash taken to the bank' },
  { name: 'reference', label: 'Reference' },
  { name: 'day', label: 'Date', type: 'date', required: true },
]

const IDS = ['accountId', 'moneyAccountId', 'fromAccountId', 'toAccountId']
/** A short form's text as the backend wants it. */
export const entryPayload = (values) => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, IDS.includes(name) ? Number(value) : value]))

export const ACCOUNT_FIELDS = [
  { name: 'code', label: 'Number', required: true, hint: 'Sets its place in the list' },
  { name: 'name', label: 'Name', required: true },
]
export const NEW_ACCOUNT_FIELDS = [
  ...ACCOUNT_FIELDS,
  {
    name: 'type',
    label: 'Kind',
    type: 'select',
    required: true,
    full: true,
    options: [{ value: 'MONEY', label: 'Money: another bank account or till' }, ...Object.entries(ACCOUNT_TYPES).map(([value, { one, note }]) => ({ value, label: `${one}: ${note[0].toLowerCase()}${note.slice(1)}` }))],
  },
]
export const accountPayload = ({ type, ...values }) => ({ ...values, type: type === 'MONEY' ? 'ASSET' : type, isMoney: type === 'MONEY' })

/** Nepal's notes and coins, largest first. */
export const CASH_NOTES = [1000, 500, 100, 50, 20, 10, 5, 2, 1]

export const CLOSE_FIELDS = [
  { name: 'throughDay', label: 'Last day to close', type: 'date', required: true, full: true },
  { name: 'note', label: 'Note', full: true },
]
export const REASON_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true }]
