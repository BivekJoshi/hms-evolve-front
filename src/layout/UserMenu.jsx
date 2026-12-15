import { useId, useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined'
import { ROLE_LABELS } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'
import { initialsOf } from '../helper/navigation.js'
import { useAuth, useLogout } from '../hooks/useAuth.js'
import { fonts, tokens } from '../theme/tokens.js'

/** The signed-in person, their account page, and the way out. */
function UserMenu() {
  const { user } = useAuth()
  const logout = useLogout()
  const [anchorEl, setAnchorEl] = useState(null)
  const buttonId = useId()
  const menuId = useId()

  const open = Boolean(anchorEl)
  const role = ROLE_LABELS[user.role] ?? user.role

  const closeMenu = () => {
    setAnchorEl(null)
    logout.reset()
  }

  return (
    <>
      <ButtonBase
        id={buttonId}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        aria-label={`${user.name}, account menu`}
        aria-haspopup="true"
        aria-controls={open ? menuId : undefined}
        aria-expanded={open ? 'true' : undefined}
        sx={{
          gap: 1.25,
          p: 0.5,
          pr: { xs: 0.5, sm: 1 },
          borderRadius: '10px',
          textAlign: 'left',
          '&:hover': { bgcolor: tokens.linen },
        }}
      >
        <Avatar sx={{ width: 36, height: 36, bgcolor: tokens.wardTint, color: 'primary.main', fontSize: '0.85rem', fontWeight: 600 }}>
          {initialsOf(user.name)}
        </Avatar>
        <Box sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 200 }}>
          <Typography noWrap sx={{ fontWeight: 600, fontSize: '0.92rem', lineHeight: 1.25 }}>
            {user.name}
          </Typography>
          <Typography noWrap sx={{ fontFamily: fonts.mono, fontSize: '0.7rem', color: 'text.secondary' }}>
            {role}
          </Typography>
        </Box>
        <ExpandMoreOutlined
          aria-hidden
          sx={{
            display: { xs: 'none', sm: 'block' },
            fontSize: 18,
            color: 'text.secondary',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 150ms ease',
          }}
        />
      </ButtonBase>

      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={open}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            elevation: 0,
            sx: { mt: 1, minWidth: 248, border: `1px solid ${tokens.line}`, borderRadius: '12px' },
          },
          list: { 'aria-labelledby': buttonId },
        }}
      >
        <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.name}</Typography>
          <Typography noWrap sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
            {user.email}
          </Typography>
          <Typography
            component="span"
            sx={{
              display: 'inline-block',
              mt: 1,
              px: 0.75,
              py: 0.25,
              borderRadius: '4px',
              bgcolor: tokens.wardTint,
              color: 'primary.main',
              fontFamily: fonts.mono,
              fontSize: '0.68rem',
            }}
          >
            {role}
          </Typography>
        </Box>
        <Divider />
        <MenuItem component={RouterLink} to={ROUTES.ACCOUNT} onClick={closeMenu} sx={{ mt: 0.5, py: 1 }}>
          <ListItemIcon>
            <ManageAccountsOutlined fontSize="small" />
          </ListItemIcon>
          Your account
        </MenuItem>
        <MenuItem onClick={() => logout.mutate()} disabled={logout.isPending} sx={{ py: 1 }}>
          <ListItemIcon>
            <LogoutOutlined fontSize="small" />
          </ListItemIcon>
          {logout.isPending ? 'Signing out…' : 'Sign out'}
        </MenuItem>
        {logout.isError && (
          <Alert severity="error" sx={{ mx: 1, mt: 0.5, maxWidth: 280 }}>
            You are still signed in. {logout.error.message}
          </Alert>
        )}
      </Menu>
    </>
  )
}

export default UserMenu
