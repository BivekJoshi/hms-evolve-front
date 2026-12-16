import { useId } from 'react'
import { NavLink, Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Logo from '../components/common/Logo.jsx'
import { getAppNavigation } from '../helper/navigation.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'
import { tokens } from '../theme/tokens.js'

export const SIDEBAR_WIDTH = 240
export const RAIL_WIDTH = 64
export const BAR_HEIGHT = 56

// Every row starts with a 28px tile, centred in the 64px rail: 12px list
// padding + 6px row padding + 14px. The logo mark sits on the same axis, so
// nothing shifts sideways when the sidebar collapses.
const TILE = 28
const RAIL_GUTTER = '21.5px' // (64 - 21px logo mark) / 2

/** Off screen but still read out: the section name while the rail shows only a rule. */
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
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
        gap: 1.25,
        px: 0.75,
        py: '3px',
        borderRadius: '8px',
        color: 'text.secondary',
        fontSize: '0.875rem',
        fontWeight: 500,
        '&:hover': { bgcolor: tokens.linen, color: 'text.primary' },
        '&[aria-current="page"]': { bgcolor: tokens.wardTint, color: 'primary.main', fontWeight: 600 },
        // The current page fills its tile, like the free bed in the logo.
        '&[aria-current="page"] .hms-nav-tile': { bgcolor: 'primary.main', color: '#FFFFFF' },
      }}
    >
      <Box
        aria-hidden
        className="hms-nav-tile"
        sx={{
          width: TILE,
          height: TILE,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '6px',
          transition: 'background-color 150ms ease, color 150ms ease',
          '& svg': { fontSize: 18 },
        }}
      >
        <Icon />
      </Box>
      {/* Labels fade instead of popping out while the drawer animates its width. */}
      <Box component="span" sx={{ opacity: collapsed ? 0 : 1, transition: 'opacity 150ms ease', whiteSpace: 'nowrap' }}>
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

function NavSection({ section, collapsed, onNavigate }) {
  const labelId = useId()
  const isLabelShown = !section.hideLabel && !collapsed

  return (
    <Box sx={{ '&:not(:first-of-type)': { mt: collapsed ? 1 : 1.75 } }}>
      {collapsed && !section.hideLabel && <Box aria-hidden sx={{ width: 24, mx: 'auto', mb: 1, borderTop: `1px solid ${tokens.line}` }} />}
      <Typography
        id={labelId}
        component="p"
        sx={isLabelShown ? { px: 0.75, pb: 0.5, fontSize: '0.75rem', fontWeight: 600, lineHeight: 1.6, color: 'text.secondary' } : visuallyHidden}
      >
        {section.label}
      </Typography>
      <List disablePadding aria-labelledby={labelId} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2px' }}>
        {section.items.map((item) => (
          <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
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
      <Box sx={{ height: BAR_HEIGHT, flexShrink: 0, display: 'flex', alignItems: 'center', px: RAIL_GUTTER, borderBottom: `1px solid ${tokens.line}` }}>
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

      <Box
        component="nav"
        aria-label="Main"
        sx={{ position: 'relative', flex: 1, overflowY: 'auto', overflowX: 'hidden', px: 1.5, py: 1.5, scrollbarWidth: 'thin' }}
      >
        {sections.map((section) => (
          <NavSection key={section.label} section={section} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </Box>
    </Box>
  )
}

export default AppSidebar
