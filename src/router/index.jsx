import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from '../layout/AppLayout.jsx'
import AuthLayout from '../layout/AuthLayout.jsx'
import MainLayout from '../layout/MainLayout.jsx'
import AccountPage from '../pages/AccountPage.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx'
import KybPage from '../pages/KybPage.jsx'
import LandingPage from '../pages/LandingPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx'
import SignupPage from '../pages/SignupPage.jsx'
import KybQueuePage from '../pages/admin/KybQueuePage.jsx'
import KybReviewPage from '../pages/admin/KybReviewPage.jsx'
import PlansPage from '../pages/admin/PlansPage.jsx'
import GuestRoute from './GuestRoute.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import RouteErrorBoundary from './RouteErrorBoundary.jsx'
import {
  AdmissionPage,
  AdmissionsPage,
  AppointmentPage,
  AppointmentsPage,
  BedsPage,
  BillPage,
  BillingSetupPage,
  BillsPage,
  BookAppointmentPage,
  DemoRequestsPage,
  DepartmentsPage,
  DepositPage,
  DepositsPage,
  DoctorPage,
  DoctorsPage,
  InsurersPage,
  LabOrderPage,
  LabPage,
  LabTestsPage,
  MedicinePage,
  MedicinesPage,
  PatientInsurancePage,
  PatientsPage,
  PharmacyPage,
  PharmacySalePage,
  PrescriptionPage,
  ReportsPage,
  StaffPage,
  VisitPage,
} from './lazyPages.js'
import { SINGLE_HOSPITAL } from '../config/env.js'
import { HOSPITAL_ROLES } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'

// Public pages: navbar + footer. A hospital's own server has nothing to advertise and starts at the sign-in page.
const publicPages = [
  { path: ROUTES.HOME, element: SINGLE_HOSPITAL ? <Navigate to={ROUTES.LOGIN} replace /> : <LandingPage /> },
  { path: '*', element: <NotFoundPage /> },
]

// Sign in / sign up. A signed-in user is sent on to their home.
const authPages = [
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  { path: ROUTES.SIGNUP, element: <SignupPage /> },
  { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
]

// Opened from an email, possibly in a browser where someone is signed in.
const emailedPages = [{ path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> }]

/** A page of a verified hospital, for people with this permission. */
const hospitalPage = (path, Page, permission, handle) => ({
  path,
  handle,
  element: (
    <ProtectedRoute requireActiveHospital permission={permission}>
      <Page />
    </ProtectedRoute>
  ),
})

const appointmentsCrumb = { label: 'Appointments', to: ROUTES.APPOINTMENTS }

const pharmacyCrumb = { label: 'Pharmacy', to: ROUTES.PHARMACY }

const hospitalPages = [
  hospitalPage(ROUTES.APPOINTMENTS, AppointmentsPage, 'appointment:view', { title: 'Appointments' }),
  hospitalPage(ROUTES.NEW_APPOINTMENT, BookAppointmentPage, 'appointment:book', { title: 'New', parent: appointmentsCrumb }),
  hospitalPage(ROUTES.APPOINTMENT, AppointmentPage, 'appointment:view', { title: 'Ticket', parent: appointmentsCrumb }),
  hospitalPage(ROUTES.VISIT, VisitPage, 'vitals:record', { title: 'Visit', parent: appointmentsCrumb }),
  hospitalPage(ROUTES.PATIENTS, PatientsPage, 'patient:manage', { title: 'Patients' }),
  hospitalPage(ROUTES.PATIENT_INSURANCE, PatientInsurancePage, 'patient:manage', { title: 'Insurance', parent: { label: 'Patients', to: ROUTES.PATIENTS } }),
  hospitalPage(ROUTES.ADMISSIONS, AdmissionsPage, 'admission:view', { title: 'Admissions' }),
  hospitalPage(ROUTES.ADMISSION, AdmissionPage, 'admission:view', { title: 'Stay', parent: { label: 'Admissions', to: ROUTES.ADMISSIONS } }),
  hospitalPage(ROUTES.BEDS, BedsPage, 'admission:manage', { title: 'Beds' }),
  hospitalPage(ROUTES.DEPOSITS, DepositsPage, 'deposit:view', { title: 'Deposits' }),
  hospitalPage(ROUTES.DEPOSIT, DepositPage, 'deposit:view', { title: 'Patient', parent: { label: 'Deposits', to: ROUTES.DEPOSITS } }),
  hospitalPage(ROUTES.PHARMACY, PharmacyPage, 'pharmacy:dispense', { title: 'Pharmacy' }),
  hospitalPage(ROUTES.PHARMACY_SALE, PharmacySalePage, 'pharmacy:dispense', { title: 'Sale', parent: pharmacyCrumb }),
  hospitalPage(ROUTES.PRESCRIPTION, PrescriptionPage, 'pharmacy:dispense', { title: 'Prescription', parent: pharmacyCrumb }),
  hospitalPage(ROUTES.MEDICINES, MedicinesPage, 'medicine:manage', { title: 'Medicines' }),
  hospitalPage(ROUTES.MEDICINE, MedicinePage, 'medicine:manage', { title: 'Stock', parent: { label: 'Medicines', to: ROUTES.MEDICINES } }),
  hospitalPage(ROUTES.LAB, LabPage, 'lab:view', { title: 'Laboratory' }),
  hospitalPage(ROUTES.LAB_TESTS, LabTestsPage, 'lab:tests', { title: 'Lab tests' }),
  hospitalPage(ROUTES.LAB_ORDER, LabOrderPage, 'lab:view', { title: 'Order', parent: { label: 'Laboratory', to: ROUTES.LAB } }),
  hospitalPage(ROUTES.BILLS, BillsPage, 'bill:view', { title: 'Bills' }),
  hospitalPage(ROUTES.BILL, BillPage, 'bill:view', { title: 'Receipt', parent: { label: 'Bills', to: ROUTES.BILLS } }),
  hospitalPage(ROUTES.BILLING_SETUP, BillingSetupPage, 'billing:setup', { title: 'Prices and tax' }),
  hospitalPage(ROUTES.REPORTS, ReportsPage, 'report:view', { title: 'Reports' }),
  hospitalPage(ROUTES.INSURERS, InsurersPage, 'insurer:manage', { title: 'Insurers' }),
  hospitalPage(ROUTES.DOCTORS, DoctorsPage, 'doctor:view', { title: 'Doctors' }),
  hospitalPage(ROUTES.DOCTOR, DoctorPage, 'doctor:manage', { title: 'Edit', parent: { label: 'Doctors', to: ROUTES.DOCTORS } }),
  hospitalPage(ROUTES.DEPARTMENTS, DepartmentsPage, 'department:manage', { title: 'Departments' }),
  hospitalPage(ROUTES.STAFF, StaffPage, 'staff:manage', { title: 'Staff' }),
]

// The signed-in app. Each page's `handle.title` names it in the top bar.
const appPages = [
  { path: ROUTES.ACCOUNT, handle: { title: 'Your account' }, element: <AccountPage /> },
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
      <ProtectedRoute permission="verification:review">
        <KybQueuePage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.ADMIN_KYB_REVIEW,
    handle: { title: 'Review', parent: { label: 'Verifications', to: ROUTES.ADMIN_KYB } },
    element: (
      <ProtectedRoute permission="verification:review">
        <KybReviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.ADMIN_PLANS,
    handle: { title: 'Plans' },
    element: (
      <ProtectedRoute permission="plan:manage">
        <PlansPage />
      </ProtectedRoute>
    ),
  },
  {
    path: ROUTES.ADMIN_DEMOS,
    handle: { title: 'Demo requests' },
    element: (
      <ProtectedRoute permission="demo:answer">
        <DemoRequestsPage />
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
      { element: SINGLE_HOSPITAL ? <AuthLayout /> : <MainLayout />, children: insideErrorBoundary(publicPages) },
      {
        element: <GuestRoute />,
        children: [{ element: <AuthLayout />, children: insideErrorBoundary(authPages) }],
      },
      { element: <AuthLayout />, children: insideErrorBoundary(emailedPages) },
      {
        element: (
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        ),
        children: insideErrorBoundary([...appPages, ...hospitalPages]),
      },
    ],
  },
])

export default router
