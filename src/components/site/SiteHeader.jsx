import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import Tooltip from '@mui/material/Tooltip'
import CallOutlined from '@mui/icons-material/CallOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import LoginOutlined from '@mui/icons-material/LoginOutlined'
import MenuOutlined from '@mui/icons-material/MenuOutlined'
import HospitalMark from './HospitalMark.jsx'
import { firstNumber, menusOf, telLink } from '../../helper/site.js'
import { useLinkTo, useSiteView, useStaffDoor } from '../../hooks/useSiteView.js'
import ThemeMenu from '../../layout/ThemeMenu.jsx'
import Look from '../../theme/Look.jsx'
import { tokens } from '../../theme/tokens.js'

// The bar is one line of 1152 px, and the hospital's name has to keep its place in it. So the rest
// goes by the room its links take: about 8 px a letter, and 34 px around each.
const roomFor = (links) => links.reduce((sum, { label }) => sum + label.length * 8 + 34, 0)
const ROOM_BESIDE_WORDS = 400 // with more, the staff's way in is only an icon
const ROOM_IN_BAR = 620 // with more, the links are behind the menu button on a wide screen too

/** The number to call in an emergency, above everything else. The same red on a dark screen. */
function EmergencyBar({ phone }) {
  return (
    <Box sx={{ bgcolor: '#B3261E', color: '#FFFFFF' }}>
      <Container maxWidth="lg" sx={{ py: 1, fontSize: '0.95rem' }}>
        Emergency:{' '}
        <Link href={telLink(phone)} color="inherit" sx={{ fontWeight: 700, textUnderlineOffset: 3 }}>{phone}</Link>
      </Container>
    </Box>
  )
}

/** For the people who work here, who open this address every day. Quiet: the page is for patients. */
function StaffButton({ isShort, sx }) {
  const { words, link } = useStaffDoor()
  if (!isShort) return <Button {...link} startIcon={<LoginOutlined />} sx={{ color: 'text.secondary', flexShrink: 0, ...sx }}>{words}</Button>
  return (
    <Tooltip title={words}>
      <IconButton {...link} aria-label={words} sx={{ color: 'text.secondary', ...sx }}><LoginOutlined sx={{ fontSize: 20 }} /></IconButton>
    </Tooltip>
  )
}

/** The menu on a smaller screen, where its links don't fit beside the name. */
function SmallMenu({ links, sx }) {
  const { look, isDark } = useSiteView()
  const { words, link } = useStaffDoor()
  const linkTo = useLinkTo()
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  return (
    <>
      <IconButton aria-label="Menu" aria-expanded={isOpen} onClick={() => setIsOpen(true)} sx={{ color: 'text.primary', ...sx }}><MenuOutlined /></IconButton>
      <Drawer anchor="right" open={isOpen} onClose={close} slotProps={{ paper: { sx: { width: 'min(340px, 86vw)' } } }}>
        <Look colors={look} isDark={isDark} sx={{ flex: 1, p: 1.5, bgcolor: tokens.surface }}>
          <IconButton aria-label="Close the menu" onClick={close} sx={{ display: 'flex', ml: 'auto', color: 'text.primary' }}><CloseOutlined /></IconButton>
          <List component="nav" aria-label="Menu">
            {links.map(({ label, href }, index) => <ListItemButton key={`${href} ${index}`} {...linkTo(href)} onClick={close} sx={{ py: 1.5, borderRadius: 2, fontSize: '1.15rem', fontWeight: 600 }}>{label}</ListItemButton>)}
            <ListItemButton {...link} sx={{ py: 1.5, borderRadius: 2, color: 'text.secondary' }}>{words}</ListItemButton>
          </List>
        </Look>
      </Drawer>
    </>
  )
}

/** Stays at the top, with the emergency number above it. How the bar and its links look is the design's. */
function SiteHeader() {
  const { site: { name, page }, logo, design, isPreview } = useSiteView()
  const linkTo = useLinkTo()
  const { bar, inside, link, name: nameSx } = design.header ?? {}
  const links = menusOf(page).header
  const room = roomFor(links)
  const isInBar = room <= ROOM_IN_BAR

  return (
    <>
      {page.emergencyPhone && <EmergencyBar phone={page.emergencyPhone} />}
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: tokens.surface, color: 'text.primary', borderBottom: `1px solid ${tokens.line}`, ...bar }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 }, minHeight: 68, ...inside }}>
            <Box {...linkTo('/')} component={RouterLink} aria-label={name} sx={{ mr: 'auto', minWidth: 0, textDecoration: 'none' }}>
              <HospitalMark name={name} logo={logo} sx={nameSx} />
            </Box>
            {isInBar && (
              <Box component="nav" aria-label="Menu" sx={{ display: { xs: 'none', lg: 'flex' }, flexShrink: 0 }}>
                {links.map(({ label, href }, index) => <Button key={`${href} ${index}`} {...linkTo(href)} color="inherit" sx={link}>{label}</Button>)}
              </Box>
            )}
            {!design.isAlwaysDark && !isPreview && <ThemeMenu sx={{ display: { xs: 'none', sm: 'inline-flex' } }} />}
            {isInBar && <StaffButton isShort={room > ROOM_BESIDE_WORDS} sx={{ display: { xs: 'none', lg: 'inline-flex' }, ml: -1.5 }} />}
            {page.phone && (
              <Button variant="contained" href={telLink(page.phone)} startIcon={<CallOutlined />} aria-label={`Call ${firstNumber(page.phone)}`} sx={{ flexShrink: 0 }}>
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{firstNumber(page.phone)}</Box>
                <Box component="span" sx={{ display: { sm: 'none' } }}>Call</Box>
              </Button>
            )}
            <SmallMenu links={links} sx={isInBar ? { display: { lg: 'none' } } : undefined} />
          </Box>
        </Container>
      </AppBar>
    </>
  )
}

export default SiteHeader
