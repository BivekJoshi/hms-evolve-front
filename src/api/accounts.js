import client from './client.js'

const at = '/hospital/accounts'

export const getBooksOverview = () => client.get(`${at}/overview`).then((data) => data.overview)

export const listAccounts = () => client.get(`${at}/chart`).then((data) => data.accounts)
export const createAccount = (values) => client.post(`${at}/chart`, values)
export const updateAccount = ({ id, ...values }) => client.patch(`${at}/chart/${id}`, values)
export const getLedger = (id, params) => client.get(`${at}/chart/${id}/ledger`, { params })

export const getJournal = (params) => client.get(`${at}/journal`, { params })
export const getJournalFile = (params) => client.get(`${at}/journal/file`, { params })
export const getBillsFile = (params) => client.get(`${at}/bills/file`, { params })
/** `name` is income-statement, balance-sheet or trial-balance. */
export const getStatement = (name, params) => client.get(`${at}/${name}`, { params }).then((data) => data.report)

export const getEntry = (id) => client.get(`${at}/entries/${id}`).then((data) => data.entry)
export const addEntry = (values) => client.post(`${at}/entries`, values)
export const cancelEntry = ({ id, ...values }) => client.post(`${at}/entries/${id}/cancel`, values)

export const listCashCounts = (params) => client.get(`${at}/cash-counts`, { params })
export const addCashCount = (values) => client.post(`${at}/cash-counts`, values)

export const getClosings = () => client.get(`${at}/closings`)
export const closeBooks = (values) => client.post(`${at}/closings`, values)
export const reopenBooks = ({ id, ...values }) => client.post(`${at}/closings/${id}/reopen`, values)
