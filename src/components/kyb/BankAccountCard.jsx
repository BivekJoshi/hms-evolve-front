import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined'
import { fonts, tokens } from '../../theme/tokens.js'

/** One bank account. `actions` (buttons) sit on the right when given. */
function BankAccountCard({ account, actions }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'center' },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 1.5,
        p: 2,
        border: `1px solid ${account.isPrimary ? tokens.ward : tokens.line}`,
        borderRadius: 2,
        bgcolor: account.isPrimary ? tokens.wardTint : 'transparent',
      }}
    >
      <Box sx={{ display: 'flex', gap: 1.5, minWidth: 0, flex: 1 }}>
        <AccountBalanceOutlined sx={{ color: 'primary.main', mt: 0.25 }} aria-hidden />
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 600 }}>
              {account.bankName}
              {account.branch && (
                <Typography component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                  {' · '}
                  {account.branch}
                </Typography>
              )}
            </Typography>
            {account.isPrimary && <Chip size="small" label="Primary" color="success" />}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
            {account.accountName}
            {' · '}
            <Box component="span" sx={{ fontFamily: fonts.mono, color: 'text.primary' }}>
              {account.accountNo}
            </Box>
          </Typography>
        </Box>
      </Box>
      {actions && <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>{actions}</Box>}
    </Box>
  )
}

export default BankAccountCard
