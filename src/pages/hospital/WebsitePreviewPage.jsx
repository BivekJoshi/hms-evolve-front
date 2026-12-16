import { useDeferredValue, useEffect, useState } from 'react'
import { Link as RouterLink, Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ConnectionError from '../../components/common/ConnectionError.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import SiteShell from '../../components/site/SiteShell.jsx'
import { PREVIEW_SITE } from '../../api/website.js'
import { ROUTES } from '../../constants/routes.js'
import { LOOK_MESSAGE } from '../../constants/website.js'
import { useHospitalTheme } from '../../hooks/useHospitalTheme.js'
import { useWebsite, useWebsitePreview } from '../../hooks/useWebsite.js'
import { onNight } from '../../theme/grounds.js'

/** Shown inside "Look", which sends the colours and design being tried out before they are saved. */
const IS_INSIDE = window.parent !== window

function useTriedLook() {
  const [look, setLook] = useState(null)
  useEffect(() => {
    if (!IS_INSIDE) return undefined
    const onMessage = ({ origin, source, data }) => {
      if (origin === window.location.origin && source === window.parent && data?.type === LOOK_MESSAGE) setLook(data.look)
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: LOOK_MESSAGE }, window.location.origin) // ready: now it can be sent
    return () => window.removeEventListener('message', onMessage)
  }, [])
  return useDeferredValue(look) // another design loads while this one stays
}

/** The web page as visitors will see it, with everything that is still a draft. */
function WebsitePreviewPage() {
  const { data: site, error, refetch } = useWebsitePreview()
  const { data: website } = useWebsite()
  const { isDeviceDark } = useHospitalTheme()
  const tried = useTriedLook()

  if (error && !site) return <ConnectionError message={error.message} onRetry={refetch} />
  if (!site) return <PageLoader fullScreen />
  const look = tried ?? site.look
  // As a visitor sees it who chose nothing: not as the admin set their own screen.
  const isDark = look.themeMode === 'DARK' || (look.themeMode === 'SYSTEM' && isDeviceDark)
  return (
    <>
      {!IS_INSIDE && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, px: 2, py: 1, ...onNight }}>
          <Typography variant="body2" sx={{ flex: '1 1 260px' }}>
            Preview, with your drafts.{website && !website.isPublished && ' Visitors can’t see this page until you publish it.'}
          </Typography>
          <Button component={RouterLink} to={ROUTES.WEBSITE} variant="outlined" size="small">Back to editing</Button>
        </Box>
      )}
      <SiteShell site={site} source={PREVIEW_SITE} look={look} isDark={isDark} isPreview>
        <Outlet />
        <ScrollRestoration />
      </SiteShell>
    </>
  )
}

export default WebsitePreviewPage
