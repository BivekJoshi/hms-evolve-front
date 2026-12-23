import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Popover from '@mui/material/Popover'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined'
import WorkHistoryOutlined from '@mui/icons-material/WorkHistoryOutlined'
import ClockButtons from '../components/hr/ClockButtons.jsx'
import { sayTimes } from '../constants/hr.js'
import { ROLE_LABELS } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'
import { initialsOf } from '../helper/navigation.js'
import { useAuth, useLogout } from '../hooks/useAuth.js'
import { useCalendar } from '../hooks/useCalendar.js'
import { useMyClock, useRefusedAway } from '../hooks/useHr.js'
import { tokens } from '../theme/tokens.js'
import { formatMoment } from '../utils/hospitalTime.js'
import CalendarChoice from './CalendarChoice.jsx'

/** Saying you are at work or on a break: only at work can you change anything. `wasRefused`: the server has just turned a change down for it. */
function ClockCard({ clock, wasRefused, onDone }) {
  const calendar = useCalendar()
  const { hereSince, breakSince } = clock.data ?? {}
  const isWorking = Boolean(hereSince) && !breakSince

  let text = 'Press the button when you arrive. Until then you can look at everything, but not change it.'
  if (isWorking) text = `At work since ${formatMoment(hereSince, calendar)}.`
  else if (breakSince) text = wasRefused ? 'That did not go through, because you are on a break. End it, then try again.' : `On a break since ${formatMoment(breakSince, calendar)}. Until it ends you can look at everything, but not change it.`
  else if (wasRefused) text = 'That did not go through, because you have not said you are here. Press the button, then try again.'

  return (
    <Box role="status" sx={{ mx: 1, mb: 1, p: 1.5, borderRadius: '8px', bgcolor: breakSince || (wasRefused && !hereSince) ? tokens.amberTint : tokens.wash }}>
      {clock.isPending && <Skeleton variant="rounded" height={72} />}
      {clock.isError && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => clock.refetch()}>Try again</Button>}>
          {clock.error.message}
        </Alert>
      )}
      {clock.isSuccess && (
        <>
          <Typography variant="body2">{text}</Typography>
          {(hereSince || clock.data.workedMinutes > 0) && <Typography variant="body2" sx={{ fontWeight: 600 }}>Worked {sayTimes(clock.data)}</Typography>}
          <Box sx={{ mt: 1.25 }}><ClockButtons clock={clock.data} onDone={onDone} size="medium" grow autoFocus={wasRefused} /></Box>
        </>
      )}
    </Box>
  )
}

/**
 * The signed-in person: whether they are at work, the dates they like, their account page, and the way out.
 * It opens by itself when a change was refused because they are not at work or on a break.
 * A Popover, not a Menu: a Menu closes on Tab, which would put the clock's buttons out
 * of reach of the keyboard.
 */
function UserMenu({ mayLoseWork }) {
  const { user, hospital } = useAuth()
  const calendar = useCalendar()
  const logout = useLogout()
  const hasClock = hospital?.status === 'ACTIVE'
  const [button, setButton] = useState(null)
  const [open, setOpen] = useState(false)
  const clock = useMyClock({ enabled: hasClock, live: open })
  const [wasRefused, setWasRefused] = useState(false)

  useRefusedAway(() => {
    setWasRefused(true)
    setOpen(true)
  })

  const role = ROLE_LABELS[user.role] ?? user.role
  const isKnown = hasClock && clock.isSuccess
  const { hereSince, breakSince } = clock.data ?? {}
  const isWorking = Boolean(hereSince) && !breakSince
  let standing = 'Not at work'
  if (breakSince) standing = `On a break since ${formatMoment(breakSince, calendar)}`
  else if (hereSince) standing = `At work since ${formatMoment(hereSince, calendar)}`

  const openMenu = () => {
    setWasRefused(false)
    setOpen(true)
    if (hasClock) clock.refetch() // the time worked has gone on
  }

  const closeMenu = () => {
    setOpen(false)
    logout.reset()
  }

  return (
    <>
      <ButtonBase
        ref={setButton}
        onClick={openMenu}
        aria-label={[user.name, isKnown && standing, 'account menu'].filter(Boolean).join(', ')}
        aria-haspopup="dialog"
        aria-expanded={open}
        sx={{
          gap: 1.25,
          px: 0.75,
          py: 0.5,
          borderRadius: '8px',
          textAlign: 'left',
          '&:hover': { bgcolor: tokens.linen },
        }}
      >
        <Badge
          variant="dot"
          overlap="circular"
          invisible={!isKnown}
          color={isWorking ? 'success' : 'warning'}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          sx={{ '& .MuiBadge-badge': { width: 10, height: 10, borderRadius: '50%', border: `2px solid ${tokens.surface}`, boxSizing: 'content-box' } }}
        >
          <Avatar sx={{ width: 32, height: 32, bgcolor: tokens.wardTint, color: 'primary.main', fontSize: '0.78rem', fontWeight: 600 }}>
            {initialsOf(user.name)}
          </Avatar>
        </Badge>
        <Box sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 200 }}>
          <Typography noWrap sx={{ fontWeight: 600, fontSize: '0.84375rem', lineHeight: 1.3 }}>
            {user.name}
          </Typography>
          <Typography noWrap sx={{ fontSize: '0.75rem', lineHeight: 1.3, ...(isKnown && !isWorking ? { color: tokens.amberInk, fontWeight: 600 } : { color: 'text.secondary' }) }}>
            {isKnown ? standing : role}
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

      <Popover
        anchorEl={button}
        open={open}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Your account',
            sx: { mt: 1, width: 300, maxWidth: 'calc(100vw - 32px)', border: `1px solid ${tokens.line}`, borderRadius: '10px', boxShadow: '0 12px 32px -12px rgba(20, 35, 43, 0.28)' },
          },
        }}
      >
        <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.name}</Typography>
          <Typography noWrap sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
            {user.email}
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: '0.85rem', color: 'text.secondary' }}>
            {role}
          </Typography>
        </Box>
        {hasClock && <ClockCard clock={clock} wasRefused={wasRefused} onDone={closeMenu} />}
        <Box sx={{ px: 1, pb: 1 }}><CalendarChoice mayLoseWork={mayLoseWork} /></Box>
        <Divider />
        <MenuList sx={{ py: 0.75 }}>
          {hasClock && (
            <MenuItem component={RouterLink} to={ROUTES.MY_WORK} onClick={closeMenu} sx={{ py: 1 }}>
              <ListItemIcon>
                <WorkHistoryOutlined fontSize="small" />
              </ListItemIcon>
              My work
            </MenuItem>
          )}
          <MenuItem component={RouterLink} to={ROUTES.ACCOUNT} onClick={closeMenu} sx={{ py: 1 }}>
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
        </MenuList>
        {logout.isError && (
          <Alert severity="error" sx={{ mx: 1, mb: 1 }}>
            You are still signed in. {logout.error.message}
          </Alert>
        )}
      </Popover>
    </>
  )
}

export default UserMenu
