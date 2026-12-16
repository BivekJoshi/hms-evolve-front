import { useState } from 'react'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined'
import DevicesOutlined from '@mui/icons-material/DevicesOutlined'
import LightModeOutlined from '@mui/icons-material/LightModeOutlined'
import { THEME_MODES } from '../constants/website.js'
import { useHospitalTheme } from '../hooks/useHospitalTheme.js'

const OWN = [
  { mode: 'LIGHT', icon: LightModeOutlined },
  { mode: 'DARK', icon: DarkModeOutlined },
  { mode: 'SYSTEM', icon: DevicesOutlined },
]

/** Light or dark, as this person likes it on this computer. Without a choice it is as the hospital set it. */
function ThemeMenu({ sx }) {
  const { isDark, choice, choose, hospitalMode } = useHospitalTheme()
  const [button, setButton] = useState(null)
  const Icon = isDark ? DarkModeOutlined : LightModeOutlined

  const take = (mode) => {
    choose(mode)
    setButton(null)
  }

  return (
    <>
      <Tooltip title="Light or dark">
        <IconButton onClick={({ currentTarget }) => setButton(currentTarget)} aria-label="Light or dark" aria-haspopup="menu" aria-expanded={Boolean(button)} sx={{ color: 'text.secondary', ...sx }}>
          <Icon sx={{ fontSize: 20 }} />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={button} open={Boolean(button)} onClose={() => setButton(null)}>
        {OWN.map(({ mode, icon: ModeIcon }) => (
          <MenuItem key={mode} selected={choice === mode} onClick={() => take(mode)}>
            <ListItemIcon><ModeIcon fontSize="small" /></ListItemIcon>
            {THEME_MODES[mode].label}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem selected={choice === null} onClick={() => take(null)}>
          <ListItemIcon><ApartmentOutlined fontSize="small" /></ListItemIcon>
          <ListItemText primary="As the hospital set it" secondary={THEME_MODES[hospitalMode].label} />
        </MenuItem>
      </Menu>
    </>
  )
}

export default ThemeMenu
