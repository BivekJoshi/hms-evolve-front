import { isRouteErrorResponse, useRouteError } from 'react-router'
import ErrorFallback from '../components/common/ErrorFallback.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'

/**
 * Shown in place of a route that crashed. One sits inside each layout, so the
 * navbar or sidebar stays on screen; moving to another page clears the error.
 * `fullScreen` is for the outermost one, when a layout itself crashed.
 */
function RouteErrorBoundary({ fullScreen = false }) {
  const error = useRouteError()

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return <ErrorFallback error={error} fullScreen={fullScreen} />
}

export default RouteErrorBoundary
