import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router'
import ConnectionError from '../components/common/ConnectionError.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import { ROUTES } from '../constants/routes.js'
import { getHomeRoute } from '../helper/session.js'
import { useArriveAtAddress, useAuth } from '../hooks/useAuth.js'

/** A path on this site, never another one: "//elsewhere.com" starts with a slash too. */
const isOurPath = (path) => /^\/(?![/\\])/.test(path ?? '')

/** The other end of components/common/MoveToAddress.jsx: hands the ticket in and goes on to the page. */
function EnterPage() {
  const { isLoading } = useAuth()
  const { mutate, data, error } = useArriveAtAddress()
  const given = new URLSearchParams(useLocation().hash.slice(1))
  const ticket = given.get('ticket')
  const path = given.get('path')

  // Not before the first look at who is signed in here: its answer, "nobody", could come after ours.
  useEffect(() => {
    if (!isLoading && ticket) mutate(ticket)
    // `mutate` is another function each time; a ticket is handed in once.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, ticket])

  if (data) return <Navigate to={isOurPath(path) ? path : getHomeRoute(data)} replace />
  // Too old, or used already, as when someone presses Back. They may still be signed in.
  if (!ticket || error?.status === 400) return <Navigate to={ROUTES.LOGIN} replace />
  if (error) return <ConnectionError message={error.message} onRetry={() => mutate(ticket)} />
  return <PageLoader fullScreen />
}

export default EnterPage
