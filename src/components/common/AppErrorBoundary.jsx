import { Component } from 'react'
import ErrorFallback from './ErrorFallback.jsx'

/**
 * The last resort: catches a crash the router's boundaries cannot, such as one
 * in a provider above the router. A crash inside a page is caught nearer to
 * where it happened, by router/RouteErrorBoundary.jsx.
 * React still needs a class component for this; there is no hook for it.
 */
class AppErrorBoundary extends Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) return <ErrorFallback error={this.state.error} fullScreen />
    return this.props.children
  }
}

export default AppErrorBoundary
