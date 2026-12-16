import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import AddOutlined from '@mui/icons-material/AddOutlined'
import FormDialogs from '../common/FormDialogs.jsx'
import PageLoader from '../common/PageLoader.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { ACCOUNT_FIELDS, ACCOUNT_TYPES, accountPayload, NEW_ACCOUNT_FIELDS } from '../../constants/accounts.js'
import { SETUP_STATUS } from '../../constants/billing.js'
import { ledgerPath } from '../../constants/routes.js'
import { useAccounts, useCreateAccount, useUpdateAccount } from '../../hooks/useAccounts.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { tokens } from '../../theme/tokens.js'
import { signedMoney } from '../../utils/format.js'

/** Every account with what it holds today, by kind. The app looks after some of them itself. */
function AccountChart() {
  const { data: accounts, isPending, error } = useAccounts()
  const create = useCreateAccount()
  const update = useUpdateAccount()
  const toggle = useUpdateAccount()
  const dialogs = useFormDialog({ create, update })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const edit = (account) =>
    dialogs.open('update', { title: `Edit ${account.name}`, fields: ACCOUNT_FIELDS, initialValues: account, toPayload: (values) => ({ id: account.id, ...values }), submitLabel: 'Save changes' })
  const add = () => dialogs.open('create', { title: 'Add account', fields: NEW_ACCOUNT_FIELDS, initialValues: { type: 'EXPENSE' }, toPayload: accountPayload, submitLabel: 'Add account' })

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Typography color="textSecondary">Where money and things of value are kept, owed, earned and spent. Open one to see every line.</Typography>
        <Button variant="outlined" startIcon={<AddOutlined />} onClick={add}>Add account</Button>
      </Box>
      {toggle.isError && <Alert severity="error" onClose={toggle.reset}>{toggle.error.message}</Alert>}
      {Object.entries(ACCOUNT_TYPES).map(([type, { label, note }]) => (
        <Panel key={type} title={label} note={note} flush>
          {accounts.filter((account) => account.type === type).map((account) => (
            <Box
              key={account.id}
              sx={{ display: 'grid', gridTemplateColumns: { xs: '52px minmax(0, 1fr) auto', md: '70px minmax(0, 1fr) 180px 190px' }, alignItems: 'center', columnGap: 2, px: { xs: 2, md: 2.5 }, py: 0.75, minHeight: 48, borderTop: `1px solid ${tokens.line}` }}
            >
              <Typography color="textSecondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>{account.code}</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Link component={RouterLink} to={ledgerPath(account.id)} color="inherit" underline="hover" sx={{ fontWeight: 500 }}>{account.name}</Link>
                {!account.isActive && <StatusChip status="false" meta={SETUP_STATUS} />}
              </Box>
              <Typography sx={{ textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }} color={account.balance ? undefined : 'textSecondary'}>{signedMoney(account.balance)}</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, gridColumn: { xs: '2 / -1', md: 'auto' } }}>
                <Button size="small" color="inherit" onClick={() => edit(account)}>Edit</Button>
                {!account.role && (
                  <Button size="small" color="inherit" loading={toggle.isPending && toggle.variables?.id === account.id} onClick={() => toggle.mutate({ id: account.id, isActive: !account.isActive })}>
                    {account.isActive ? 'Turn off' : 'Turn on'}
                  </Button>
                )}
              </Box>
            </Box>
          ))}
        </Panel>
      ))}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default AccountChart
