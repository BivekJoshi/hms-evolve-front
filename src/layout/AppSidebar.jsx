import { useId } from 'react'
import { NavLink, Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined'
import Logo from '../components/common/Logo.jsx'
import { HOSPITAL_STATUS } from '../constants/kyb.js'
import { getAppNavigation, initialsOf } from '../helper/navigation.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'
import { fonts, tokens } from '../theme/tokens.js'

// Every row starts with a 36px tile, centred in the 72px rail: 12px list
// padding + 6px row padding + 18px. The logo mark sits on the same axis, so
// nothing shifts sideways when the sidebar collapses.
const TILE = 36
const RAIL_GUTTER = '25px' // (72 - 21px logo mark) / 2

/** Status dot colours, keyed by the chip colour in constants/kyb.js. */
const DOT_COLORS = { success: 'primary.main', warning: 'secondary.main', error: 'error.main', default: 'text.secondary' }

/** Off screen but still read out: the section name while the rail shows only a rule. */
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
}

/** Labels fade instead of popping out while the drawer animates its width. */
const fade = (hidden) => ({ opacity: hidden ? 0 : 1, transition: 'opacity 150ms ease', whiteSpace: 'nowrap' })

function Tile({ children, sx }) {
  return (
    <Box
      aria-hidden
      className="hms-nav-tile"
      sx={{
        width: TILE,
        height: TILE,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: '8px',
        transition: 'background-color 150ms ease, color 150ms ease',
        '& svg': { fontSize: 20 },
        ...sx,
      }}
    >
      {children}
    </Box>
  )
}

/** Who the app is working for: the hospital, or the platform for super admins. */
function Workspace({ collapsed }) {
  const { hospital } = useAuth()
  const name = hospital?.name ?? 'Platform administration'
  const status = hospital && (HOSPITAL_STATUS[hospital.status] ?? { label: hospital.status, color: 'default' })

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mx: 1.5, px: 0.75, py: 1.5 }}>
      <Tile sx={{ bgcolor: tokens.ink, color: '#FFFFFF', fontFamily: fonts.mono, fontWeight: 600, fontSize: '0.8rem' }}>
        {hospital ? initialsOf(hospital.name) : <AdminPanelSettingsOutlined />}
      </Tile>
      <Box sx={{ minWidth: 0, flex: 1, ...fade(collapsed) }}>
        <Typography
          title={name}
          sx={{ fontWeight: 600, fontSize: '0.92rem', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {name}
        </Typography>
        <Typography
          component="p"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            fontFamily: fonts.mono,
            fontSize: '0.7rem',
            color: 'text.secondary',
          }}
        >
          {status ? (
            <>
              <Box
                component="span"
                aria-hidden
                sx={{ width: 7, height: 7, borderRadius: '2px', bgcolor: DOT_COLORS[status.color] }}
              />
              {status.label}
            </>
          ) : (
            'All hospitals'
          )}
        </Typography>
      </Box>
    </Box>
  )
}

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon
  const link = (
    <ListItemButton
      component={NavLink}
      to={item.to}
      end={item.end} // when another item's address continues this one's
      onClick={onNavigate}
      sx={{
        // Without these the button grows to fit its hidden label in the rail,
        // and focusing it scrolls the whole nav sideways.
        minWidth: 0,
        overflow: 'hidden',
        gap: 1.5,
        px: 0.75,
        py: 0.5,
        borderRadius: '10px',
        color: 'text.secondary',
        fontSize: '0.95rem',
        fontWeight: 500,
        '&:hover': { bgcolor: tokens.linen, color: 'text.primary' },
        '&[aria-current="page"]': { bgcolor: tokens.wardTint, color: 'primary.main', fontWeight: 600 },
        // The current page fills its tile, like the free bed in the logo.
        '&[aria-current="page"] .hms-nav-tile': { bgcolor: 'primary.main', color: '#FFFFFF' },
      }}
    >
      <Tile>
        <Icon />
      </Tile>
      <Box component="span" sx={fade(collapsed)}>
        {item.label}
      </Box>
    </ListItemButton>
  )

  return (
    <ListItem disablePadding>
      {collapsed ? (
        <Tooltip title={item.label} placement="right">
          {link}
        </Tooltip>
      ) : (
        link
      )}
    </ListItem>
  )
}

/** A module on the roadmap: shown so staff know it is coming, but not a link. */
function SoonItem({ item }) {
  const Icon = item.icon
  return (
    <ListItem sx={{ gap: 1.5, px: 0.75, py: 0.25, color: 'text.secondary', fontSize: '0.92rem' }}>
      <Tile>
        <Icon />
      </Tile>
      <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.label}
      </Box>
    </ListItem>
  )
}

function NavSection({ section, collapsed, onNavigate }) {
  const labelId = useId()
  const noteId = useId()
  // The rail only has room for places you can go.
  const items = collapsed ? section.items.filter((item) => !item.soon) : section.items
  if (items.length === 0) return null

  return (
    <Box sx={{ mt: 1 }}>
      <Box sx={{ position: 'relative', height: 32, display: 'flex', alignItems: 'center', px: 0.75 }}>
        <Typography
          id={labelId}
          variant="overline"
          sx={collapsed ? visuallyHidden : { fontSize: '0.68rem', color: 'text.secondary' }}
        >
          {section.label}
        </Typography>
        {collapsed && <Box aria-hidden sx={{ width: 24, mx: 'auto', borderTop: `1px solid ${tokens.line}` }} />}
        {section.note && !collapsed && (
          <Typography
            id={noteId}
            component="span"
            sx={{
              ml: 'auto',
              px: 0.75,
              py: 0.25,
              borderRadius: '4px',
              border: `1px solid ${tokens.line}`,
              bgcolor: tokens.linen,
              color: 'text.secondary',
              fontFamily: fonts.mono,
              fontSize: '0.62rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              lineHeight: 1.4,
            }}
          >
            {section.note}
          </Typography>
        )}
      </Box>
      <List
        disablePadding
        aria-labelledby={section.note && !collapsed ? `${labelId} ${noteId}` : labelId}
        sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.25 }}
      >
        {items.map((item) =>
          item.soon ? (
            <SoonItem key={item.label} item={item} />
          ) : (
            <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
          ),
        )}
      </List>
    </Box>
  )
}

/**
 * The sidebar's contents. The layout puts it in a permanent drawer on desktop
 * (`collapsed` shrinks it to an icon rail) and a temporary one on phones,
 * where `onNavigate` closes the drawer once a link is chosen.
 */
function AppSidebar({ collapsed = false, onNavigate }) {
  const { user, hospital, can } = useAuth()
  const sections = getAppNavigation({ user, hospital, can })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          height: 64,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          px: RAIL_GUTTER,
          borderBottom: `1px solid ${tokens.line}`,
        }}
      >
        <Box
          component={RouterLink}
          to={getHomeRoute({ user, hospital })}
          onClick={onNavigate}
          aria-label="HMS Evolve home"
          sx={{ display: 'flex', maxWidth: '100%', textDecoration: 'none', borderRadius: '4px' }}
        >
          <Logo compact={collapsed} />
        </Box>
      </Box>

      <Workspace collapsed={collapsed} />

      <Box
        component="nav"
        aria-label="Main"
        sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', px: 1.5, pb: 3, borderTop: `1px solid ${tokens.line}` }}
      >
        {sections.map((section) => (
          <NavSection key={section.label} section={section} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </Box>
    </Box>
  )
}

export default AppSidebar
