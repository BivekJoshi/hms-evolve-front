import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import BankAccountCard from './BankAccountCard.jsx'
import BankAccountDialog from '../../form/BankAccountDialog.jsx'
import { MAX_BANK_ACCOUNTS } from '../../constants/kyb.js'
import { useDeleteBankAccount, useUpdateBankAccount } from '../../hooks/useKyb.js'
import { tokens } from '../../theme/tokens.js'

/** The hospital's bank accounts: add, edit, remove, and choose the primary one. */
function KybBankAccountsStep({ accounts }) {
  const [dialog, setDialog] = useState(null) // { account } — account is null when adding
  const update = useUpdateBankAccount()
  const remove = useDeleteBankAccount()
  const atLimit = accounts.length >= MAX_BANK_ACCOUNTS
  const busy = update.isPending || remove.isPending

  const makePrimary = (account) => {
    const { id, bankName, branch, accountName, accountNo } = account
    update.mutate({ id, bankName, branch: branch ?? '', accountName, accountNo, isPrimary: true })
  }

  const error = update.error?.message || remove.error?.message

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {accounts.length === 0 ? (
        <Box sx={{ p: 3, border: `1px dashed ${tokens.line}`, borderRadius: 2, textAlign: 'center' }}>
          <Typography color="text.secondary">No bank accounts added. You can skip this step.</Typography>
        </Box>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.5 }}>
          {accounts.map((account) => (
            <Box component="li" key={account.id}>
              <BankAccountCard
                account={account}
                actions={
                  <>
                    {!account.isPrimary && (
                      <Button size="small" onClick={() => makePrimary(account)} disabled={busy}>
                        Make primary
                      </Button>
                    )}
                    <Button size="small" onClick={() => setDialog({ account })} disabled={busy}>
                      Edit
                    </Button>
                    <IconButton
                      size="small"
                      aria-label={`Remove ${account.bankName} account ${account.accountNo}`}
                      onClick={() => remove.mutate(account.id)}
                      disabled={busy}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </>
                }
              />
            </Box>
          ))}
        </Box>
      )}

      <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<AddOutlined />}
          onClick={() => setDialog({ account: null })}
          disabled={atLimit}
        >
          Add bank account
        </Button>
        {atLimit && (
          <Typography variant="body2" color="text.secondary">
            You can add up to {MAX_BANK_ACCOUNTS} accounts. Remove one to add another.
          </Typography>
        )}
      </Box>

      {dialog && (
        <BankAccountDialog
          account={dialog.account}
          hasOtherAccounts={accounts.some((account) => account.id !== dialog.account?.id)}
          onClose={() => setDialog(null)}
        />
      )}
    </Box>
  )
}

export default KybBankAccountsStep
