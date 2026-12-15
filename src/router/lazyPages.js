import { lazy } from 'react'

// The booking pages load when first opened, so the sign-in page stays light.
export const AppointmentPage = lazy(() => import('../pages/hospital/AppointmentPage.jsx'))
export const AppointmentsPage = lazy(() => import('../pages/hospital/AppointmentsPage.jsx'))
export const BillPage = lazy(() => import('../pages/hospital/BillPage.jsx'))
export const BillingSetupPage = lazy(() => import('../pages/hospital/BillingSetupPage.jsx'))
export const BillsPage = lazy(() => import('../pages/hospital/BillsPage.jsx'))
export const BookAppointmentPage = lazy(() => import('../pages/hospital/BookAppointmentPage.jsx'))
export const DepartmentsPage = lazy(() => import('../pages/hospital/DepartmentsPage.jsx'))
export const DoctorPage = lazy(() => import('../pages/hospital/DoctorPage.jsx'))
export const DoctorsPage = lazy(() => import('../pages/hospital/DoctorsPage.jsx'))
export const PatientsPage = lazy(() => import('../pages/hospital/PatientsPage.jsx'))
export const VisitPage = lazy(() => import('../pages/hospital/VisitPage.jsx'))
export const StaffPage = lazy(() => import('../pages/hospital/StaffPage.jsx'))
