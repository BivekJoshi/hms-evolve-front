import { createBrowserRouter } from 'react-router'
import AppLayout from '../layout/AppLayout.jsx'
import AuthLayout from '../layout/AuthLayout.jsx'
import MainLayout from '../layout/MainLayout.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import KybPage from '../pages/KybPage.jsx'
import LandingPage from '../pages/LandingPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import SignupPage from '../pages/SignupPage.jsx'
import KybQueuePage from '../pages/admin/KybQueuePage.jsx'
import KybReviewPage from '../pages/admin/KybReviewPage.jsx'
import PlansPage from '../pages/admin/PlansPage.jsx'
import GuestRoute from './GuestRoute.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import RouteErrorBoundary from './RouteErrorBoundary.jsx'
import { HOSPITAL_ROLES, PLATFORM_ROLES } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'

// Public pages: navbar + footer
const publicPages = [
  { path: ROUTES.HOME, element: <LandingPage /> },
  { path: '*', element: <NotFoundPage /> },
]

// Sign in / sign up. A signed-in user is sent on to their home.
const authPages = [
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  { path: ROUTES.SIGNUP, element: <SignupPage /> },
]

// The signed-in app. Each page's `handle.title` names it in the top bar.
const appPages = [
  {
    path: ROUTES.KYB,
    handle: { title: 'Verification' },
    element: (
      <ProtectedRoute roles={HOSPITAL_ROLES}>
        <KybPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.DASHBOARD,
    handle: { title: 'Dashboard' },
    element: (
      <ProtectedRoute roles={HOSPITAL_ROLES} requireActiveHospital>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.ADMIN_KYB,
    handle: { title: 'Verifications' },
    element: (
      <ProtectedRoute roles={PLATFORM_ROLES}>
        <KybQueuePage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.ADMIN_KYB_REVIEW,
    handle: { title: 'Review', parent: { label: 'Verifications', to: ROUTES.ADMIN_KYB } },
    element: (
      <ProtectedRoute roles={PLATFORM_ROLES}>
        <KybReviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.ADMIN_PLANS,
    handle: { title: 'Plans' },
    element: (
      <ProtectedRoute roles={PLATFORM_ROLES}>
        <PlansPage />
      </ProtectedRoute>
    ),
  },
]

// A page that crashes is replaced by the error screen inside its layout, so the
// navbar or sidebar stays and the user can go elsewhere.
const insideErrorBoundary = (pages) => [{ errorElement: <RouteErrorBoundary />, children: pages }]

const router = createBrowserRouter([
  {
    // A crash in a layout or a route guard has no layout left to show; it lands here, full screen.
    errorElement: <RouteErrorBoundary fullScreen />,
    children: [
      { element: <MainLayout />, children: insideErrorBoundary(publicPages) },
      {
        element: <GuestRoute />,
        children: [{ element: <AuthLayout />, children: insideErrorBoundary(authPages) }],
      },
      {
        element: (
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        ),
        children: insideErrorBoundary(appPages),
      },
    ],
  },
])

export default router
