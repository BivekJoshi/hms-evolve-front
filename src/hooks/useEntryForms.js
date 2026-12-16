import { entryPayload, expenseFields, incomeFields, transferFields } from '../constants/accounts.js'
import { newRequestKey } from '../helper/billMath.js'
import { hospitalDay } from '../utils/hospitalTime.js'
import { useAddEntry } from './useAccounts.js'
import { useFormDialog } from './useFormDialog.js'

/** The short forms for writing in the books. `open('EXPENSE')` shows one; give `dialogs` to FormDialogs. */
export function useEntryForms(accounts = []) {
  const dialogs = useFormDialog({ entry: useAddEntry() })
  const byRole = (role) => String(accounts.find((account) => account.role === role)?.id ?? '')

  const open = (kind) => {
    const requestKey = newRequestKey()
    const forms = {
      EXPENSE: { title: 'Write an expense', fields: expenseFields(accounts), initialValues: { moneyAccountId: byRole('CASH') }, submitLabel: 'Save expense' },
      INCOME: { title: 'Other income', text: 'Money that isn’t on a bill, such as rent from the canteen or a grant.', fields: incomeFields(accounts), initialValues: { moneyAccountId: byRole('CASH') }, submitLabel: 'Save income' },
      TRANSFER: {
        title: 'Move money',
        text: 'Between the till and the bank, or when card and online payments arrive in the bank.',
        fields: transferFields(accounts),
        initialValues: { fromAccountId: byRole('CASH'), toAccountId: byRole('BANK') },
        submitLabel: 'Save',
      },
    }
    const { initialValues, ...form } = forms[kind]
    dialogs.open('entry', { ...form, initialValues: { ...initialValues, day: hospitalDay() }, toPayload: (values) => ({ ...entryPayload(values), kind, requestKey }) })
  }
  return { open, dialogs }
}
