import { Outlet, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { HAS_ADDRESS } from '../config/env.js'
import { SHOWN_OFFLINE } from '../constants/website.js'
import { usePublishWebsite, useWebsiteOverview } from '../hooks/useWebsite.js'

/** While the page is offline it says so, with the way to change it: nobody should work on a page that visitors can't see without knowing it. */
function OfflineLine() {
  const { data: overview } = useWebsiteOverview()
  const publish = usePublishWebsite()
  if (!overview || overview.isPublished) return null

  return (
    <Alert
      severity={publish.isError ? 'error' : 'warning'}
      sx={{ mb: 2.5, alignItems: 'center', '& .MuiAlert-action': { pt: 0 } }}
      action={<Button color="inherit" variant="outlined" loading={publish.isPending} onClick={() => publish.mutate({ isPublished: true })} sx={{ whiteSpace: 'nowrap' }}>Put online</Button>}
    >
      {publish.isError ? publish.error.message : `Your web page is offline. ${SHOWN_OFFLINE}`}
    </Alert>
  )
}

/** Around every Website screen: above each of them stands when nobody can see the page. Asked again on every screen, because someone else may have changed it. */
function WebsiteLayout() {
  const { pathname } = useLocation()
  return (
    <>
      {HAS_ADDRESS ? <OfflineLine key={pathname} /> : <Alert severity="info" sx={{ mb: 2.5 }}>Hospitals have no address of their own here, so nobody can open your web page yet. The preview works.</Alert>}
      <Outlet />
    </>
  )
}

export default WebsiteLayout
