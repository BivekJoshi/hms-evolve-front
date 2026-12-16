import { useEffect } from 'react'
import ConnectionError from './ConnectionError.jsx'
import PageLoader from './PageLoader.jsx'
import { addressOf } from '../../config/env.js'
import { ROUTES } from '../../constants/routes.js'
import { useLeaveForAddress } from '../../hooks/useAuth.js'

/**
 * Takes a signed-in person to their hospital's own address (the site's own for no
 * `slug`), and there to `path`. Browsers keep a sign-in to the address it was made at,
 * so a ticket goes along, behind the # where no server writes it down.
 */
function MoveToAddress({ slug, path }) {
  const { mutate, error } = useLeaveForAddress()

  const move = () =>
    mutate(undefined, {
      onSuccess: ({ ticket }) => window.location.replace(`${addressOf(slug)}${ROUTES.ENTER}#${new URLSearchParams({ ticket, path })}`),
    })

  // Once, as the page opens: again only when asked, after it failed.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(move, [])

  return error ? <ConnectionError message={error.message} onRetry={move} /> : <PageLoader fullScreen />
}

export default MoveToAddress
