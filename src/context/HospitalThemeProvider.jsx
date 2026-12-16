import { useEffect, useState } from 'react'
import GlobalStyles from '@mui/material/GlobalStyles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { SITE_SLUG } from '../config/env.js'
import { readSaved, save } from '../helper/savedChoice.js'
import { useAuth } from '../hooks/useAuth.js'
import { useSite } from '../hooks/useWebsite.js'
import { lookStyles } from '../theme/palette.js'
import { ThemeContext } from './themeContext.js'

const CHOICE_KEY = 'hms.theme'
const LAST_KEY = 'hms.lastLook' // also read by public/theme-start.js

/** The look this page had last time, until the server says whose page it is. */
function readLast() {
  try {
    return JSON.parse(readSaved(LAST_KEY)) ?? {}
  } catch {
    return {}
  }
}

/**
 * The colours of every page: the hospital's own two (Website → Look), light or dark.
 * Light or dark is the person's own choice on this computer; without one the hospital's;
 * and where that says "as the device", the device's. They are put on the page as CSS
 * variables (theme/palette.js), so menus and dialogs have them too.
 */
function HospitalThemeProvider({ children }) {
  const { hospital, isLoading, loadError } = useAuth()
  const { site, error } = useSite()
  const isDeviceDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true })
  const [choice, setChoice] = useState(() => readSaved(CHOICE_KEY))
  const [last] = useState(readLast)

  // At a hospital's address the page is in its colours before anyone has signed in.
  const isWaiting = isLoading || loadError || (SITE_SLUG && !site && !error)
  const { color, accent, themeMode } = hospital?.website ?? site?.look ?? (isWaiting ? last : {})
  const mode = choice ?? themeMode ?? 'LIGHT'
  const isDark = mode === 'DARK' || (mode === 'SYSTEM' && isDeviceDark)

  useEffect(() => {
    document.documentElement.classList.remove('starts-dark')
    if (!isWaiting) save(LAST_KEY, JSON.stringify({ color, accent, themeMode, isDark }))
  }, [isWaiting, color, accent, themeMode, isDark])

  const value = {
    isDark,
    /** 'LIGHT', 'DARK', 'SYSTEM' (as the device), or null: as the hospital wants it. */
    choice,
    choose: (next) => {
      save(CHOICE_KEY, next)
      setChoice(next)
    },
    hospitalMode: themeMode ?? 'LIGHT',
    isDeviceDark,
  }

  return (
    <ThemeContext.Provider value={value}>
      <GlobalStyles styles={{ 'html:root': lookStyles({ color, accent }, isDark) }} />
      {children}
    </ThemeContext.Provider>
  )
}

export default HospitalThemeProvider
