import { useId, useState } from 'react'
import { NavLink, Link as RouterLink, useLocation } from 'react-router'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Logo from '../components/common/Logo.jsx'
import { getNavGroups, groupAt } from '../helper/navigation.js'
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

const tile = {
  width: TILE,
  height: TILE,
  flexShrink: 0,
  display: 'grid',
  placeItems: 'center',
  borderRadius: '6px',
  transition: 'background-color 150ms ease, color 150ms ease',
  '& svg': { fontSize: 18 },
}

/** Labels fade instead of popping out while the drawer animates its width. */
const fadingLabel = (collapsed) => ({ opacity: collapsed ? 0 : 1, transition: 'opacity 150ms ease', whiteSpace: 'nowrap' })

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
        '&[aria-current="page"] .hms-nav-tile': { bgcolor: 'primary.main', color: 'primary.contrastText' },
      }}
    >
      <Box aria-hidden className="hms-nav-tile" sx={tile}>
        <Icon />
      </Box>
      <Box component="span" sx={fadingLabel(collapsed)}>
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

/** Opened at the page the person is on, which may be far down the list. */
const showCurrentPage = (panel) => panel?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })

/**
 * The main heads side by side, each an icon over its name; in the rail, one icon
 * above the other. A dot marks the head the current page is under while another is open.
 */
function GroupTabs({ groups, open, current, collapsed, tabId, panelId, onOpen }) {
  return (
    <Tabs
      value={open}
      onChange={(event, key) => onOpen(key)}
      orientation={collapsed ? 'vertical' : 'horizontal'}
      variant={collapsed ? 'standard' : 'fullWidth'}
      aria-label="Menu groups"
      sx={{ flexShrink: 0, px: collapsed ? 0 : 0.75, borderBottom: `1px solid ${tokens.line}` }}
    >
      {groups.map(({ key, label, icon: Icon }) => {
        const tab = (
          <Tab
            key={key}
            value={key}
            id={tabId(key)}
            aria-controls={open === key ? panelId : undefined}
            label={collapsed ? undefined : label}
            icon={
              <Box component="span" sx={{ position: 'relative', display: 'grid' }}>
                <Icon sx={{ fontSize: 22 }} />
                {current === key && open !== key && (
                  <Box component="span" sx={{ position: 'absolute', top: -1, right: -4, width: 7, height: 7, borderRadius: '50%', bgcolor: 'primary.main' }} />
                )}
              </Box>
            }
            sx={{
              gap: 0.25,
              minHeight: collapsed ? 44 : 60,
              px: 0,
              py: 0.75,
              fontSize: '0.75rem',
              fontWeight: 600,
              lineHeight: 1.4,
              '& .MuiTab-icon': { m: 0 },
              '&:hover:not(.Mui-selected)': { bgcolor: tokens.linen },
              '&.Mui-focusVisible': { outlineOffset: -3 }, // the row cuts off anything outside it
            }}
          />
        )
        return collapsed ? (
          <Tooltip key={key} value={key} title={label} placement="right">
            {tab}
          </Tooltip>
        ) : (
          tab
        )
      })}
    </Tabs>
  )
}

/** The open head's sections. Scrolls by itself, so that the heads stay in view; on a very low screen the whole sidebar scrolls. `panelProps` tie it to its tab. */
function NavPanel({ sections, collapsed, onNavigate, ...panelProps }) {
  return (
    <Box
      {...panelProps}
      ref={showCurrentPage}
      sx={{
        position: 'relative',
        minHeight: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        px: 1.5,
        py: 1.5,
        scrollPaddingBlock: '12px', // keeps showCurrentPage and the Tab key clear of the edges
        scrollbarWidth: 'thin',
        '@media (max-height: 480px)': { flexShrink: 0 },
      }}
    >
      {sections.map((section) => (
        <NavSection key={section.label} section={section} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </Box>
  )
}

/** The open head: the one the page is under, until the person chooses another. Going to another page opens that page's head. */
function useOpenGroup(groups) {
  const { pathname } = useLocation()
  const current = groupAt(groups, pathname)
  const [state, setState] = useState({ pathname, open: current })

  if (state.pathname !== pathname) setState({ pathname, open: current ?? state.open })

  // A head can disappear, or none be known yet: what someone may see changes when their hospital is verified.
  const group = groups.find(({ key }) => key === state.open) ?? groups[0]
  return { current, group, setOpen: (open) => setState({ pathname, open }) }
}

/**
 * The sidebar's contents. The layout puts it in a permanent drawer on desktop
 * (`collapsed` shrinks it to an icon rail) and a temporary one on phones,
 * where `onNavigate` closes the drawer once a link is chosen.
 */
function AppSidebar({ collapsed = false, onNavigate }) {
  const { user, hospital, can } = useAuth()
  const groups = getNavGroups({ user, hospital, can })
  const { current, group, setOpen } = useOpenGroup(groups)
  const navId = useId()
  const tabId = (key) => `${navId}-${key}`
  const panelId = `${navId}-panel`
  // With one head there is nothing to choose between: a hospital that is not verified yet has only its verification.
  const hasTabs = groups.length > 1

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

      <Box component="nav" aria-label="Main" sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'thin' }}>
        {hasTabs && <GroupTabs groups={groups} open={group.key} current={current} collapsed={collapsed} tabId={tabId} panelId={panelId} onOpen={setOpen} />}
        {group && (
          <NavPanel
            key={group.key}
            sections={group.sections}
            collapsed={collapsed}
            onNavigate={onNavigate}
            {...(hasTabs && { id: panelId, role: 'tabpanel', 'aria-labelledby': tabId(group.key) })}
          />
        )}
      </Box>
    </Box>
  )
}

export default AppSidebar
