import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import PageLoader from '../components/common/PageLoader.jsx'
import AuthLayout from '../layout/AuthLayout.jsx'
import MainLayout from '../layout/MainLayout.jsx'
import EnterPage from '../pages/EnterPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import GuestRoute from './GuestRoute.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import RouteErrorBoundary from './RouteErrorBoundary.jsx'
import {
  AccountPage,
  AdmissionPage,
  AdmissionsPage,
  AppLayout,
  AppointmentPage,
  AppointmentsPage,
  BedsPage,
  BillPage,
  BillingSetupPage,
  BillsPage,
  BookAppointmentPage,
  CheckInPage,
  DemoRequestsPage,
  DepartmentsPage,
  DepositPage,
  DepositsPage,
  DoctorPage,
  DoctorsPage,
  ImagingOrderPage,
  ImagingPage,
  ImagingStudiesPage,
  InsurersPage,
  LabOrderPage,
  LabPage,
  LabTestsPage,
  PackagesPage,
  PackageSalePage,
  PackageSalesPage,
  MedicinePage,
  BatchPatientsPage,
  LetterheadPage,
  ListsPage,
  LicencesPage,
  AmbulancesPage,
  AmbulanceTripPage,
  EmergencyPage,
  EmergencySetupPage,
  EmergencyVisitPage,
  EquipmentListPage,
  EquipmentPage,
  BloodBankPage,
  BloodSetupPage,
  BloodRequestPage,
  BloodUnitPage,
  BloodDonorPage,
  ReportIncidentPage,
  IncidentsPage,
  IncidentPage,
  ComplaintsPage,
  ComplaintPage,
  StorePage,
  StoreItemPage,
  StoreDeliveryPage,
  StoreCountPage,
  StoreRequestsPage,
  StoreRequestPage,
  NewStoreRequestPage,
  CleaningPage,
  MealsPage,
  MealTimesPage,
  MedicineSafetyPage,
  ReviewsPage,
  WriteOffsPage,
  MedicinesPage,
  PatientPage,
  PatientsPage,
  ReferralsPage,
  PharmacyPage,
  PharmacySalePage,
  PrescriptionPage,
  ReportsPage,
  MonthlyFiguresPage,
  SuppliersPage,
  SupplierPage,
  PurchasesPage,
  NewPurchasePage,
  PurchasePage,
  NewDeliveryPage,
  DeliveryPage,
  StaffPage,
  MySharePage,
  MyWorkPage,
  StaffMemberPage,
  RosterPage,
  AttendancePage,
  LeavePage,
  AccountsPage,
  LedgerPage,
  JournalEntryPage,
  NewJournalEntryPage,
  PayrollsPage,
  PayrollPage,
  SharePage,
  SharesPage,
  TasksPage,
  RemindersPage,
  AuditPage,
  TheatrePage,
  SurgeryPage,
  ImplantsPage,
  OperatingRoomsPage,
  VisitPage,
  WaitingRoomPage,
  WaitingRoomScreen,
  HandoversPage,
  MaternityPage,
  CertificatesPage,
  WardBoardPage,
  WorkReportsPage,
  CriticalPage,
  ControlsPage,
  ControlPage,
  SendOutsPage,
  ControlledPage,
  RegisterPage,
  DashboardPage,
  ForgotPasswordPage,
  HospitalSitePage,
  KybPage,
  KybQueuePage,
  KybReviewPage,
  LandingPage,
  PlansPage,
  ResetPasswordPage,
  SignupPage,
  SiteFrontPage,
  SiteNewsPage,
  SiteNewsPostPage,
  SiteWrittenPage,
  WebsitePage,
  WebsiteFaqsPage,
  WebsiteFilesPage,
  WebsiteFrontPage,
  WebsiteLayout,
  WebsiteLinksPage,
  WebsiteLookPage,
  WebsiteMessagesPage,
  WebsitePagesPage,
  WebsitePostPage,
  WebsitePostsPage,
  WebsitePreviewPage,
  WebsiteTestimonialsPage,
  WebsiteWrittenPage,
} from './lazyPages.js'
import { HOSPITAL_SLUG, SITE_SLUG } from '../config/env.js'
import { HOSPITAL_ROLES } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'

// Our own public pages: navbar + footer. A hospital's address starts with the hospital's page instead.
const publicPages = [
  ...(SITE_SLUG ? [] : [{ path: ROUTES.HOME, element: <LandingPage /> }]),
  { path: '*', element: <NotFoundPage /> },
]

// The web page of a hospital: at its own address, and in its admin's preview. They share their top and foot.
const sitePages = [
  { index: true, element: <SiteFrontPage /> },
  { path: 'page/:slug', element: <SiteWrittenPage /> },
  { path: 'news', element: <SiteNewsPage /> },
  { path: 'news/:slug', element: <SiteNewsPostPage /> },
]

// Sign in / sign up. A signed-in user is sent on to their home.
const authPages = [
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  // Another hospital is registered at our own address, not at this one's.
  { path: ROUTES.SIGNUP, element: HOSPITAL_SLUG ? <Navigate to={ROUTES.LOGIN} replace /> : <SignupPage /> },
  { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
]

// Opened from an email, possibly in a browser where someone is signed in.
const emailedPages = [{ path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> }]

/** A page of a verified hospital, for people with this permission, or any of several. */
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

const patientsCrumb = { label: 'Patients', to: ROUTES.PATIENTS }

const pharmacyCrumb = { label: 'Pharmacy', to: ROUTES.PHARMACY }

const purchasesCrumb = { label: 'Purchases', to: ROUTES.PURCHASES }

const bloodCrumb = { label: 'Blood bank', to: ROUTES.BLOOD }

const accountsCrumb = { label: 'Accounts', to: ROUTES.ACCOUNTS }
const storeCrumb = { label: 'General store', to: ROUTES.STORE }
const storeRequestsCrumb = { label: 'Requests', to: ROUTES.STORE_REQUESTS }
const websiteCrumb = { label: 'Web page', to: ROUTES.WEBSITE }
const newsCrumb = { label: 'News', to: ROUTES.WEBSITE_POSTS }

// What makes the hospital's web page, for its admin. Above each stands whether visitors can see the page.
const websitePages = {
  element: (
    <ProtectedRoute requireActiveHospital permission="website:manage">
      <WebsiteLayout />
    </ProtectedRoute>
  ),
  children: [
    { path: ROUTES.WEBSITE, handle: { title: 'Web page' }, element: <WebsitePage /> },
    { path: ROUTES.WEBSITE_FRONT, handle: { title: 'Front page', parent: websiteCrumb }, element: <WebsiteFrontPage /> },
    { path: ROUTES.WEBSITE_LOOK, handle: { title: 'Look', parent: websiteCrumb }, element: <WebsiteLookPage /> },
    { path: ROUTES.WEBSITE_PAGES, handle: { title: 'Pages', parent: websiteCrumb }, element: <WebsitePagesPage /> },
    { path: ROUTES.WEBSITE_PAGE, handle: { title: 'Page', parent: { label: 'Pages', to: ROUTES.WEBSITE_PAGES } }, element: <WebsiteWrittenPage /> },
    { path: ROUTES.WEBSITE_POSTS, handle: { title: 'News', parent: websiteCrumb }, element: <WebsitePostsPage /> },
    { path: ROUTES.WEBSITE_NEW_POST, handle: { title: 'Write news', parent: newsCrumb }, element: <WebsitePostPage /> },
    { path: ROUTES.WEBSITE_POST, handle: { title: 'Edit', parent: newsCrumb }, element: <WebsitePostPage /> },
    { path: ROUTES.WEBSITE_FILES, handle: { title: 'Pictures and files', parent: websiteCrumb }, element: <WebsiteFilesPage /> },
    { path: ROUTES.WEBSITE_LINKS, handle: { title: 'Menu and links', parent: websiteCrumb }, element: <WebsiteLinksPage /> },
    { path: ROUTES.WEBSITE_MESSAGES, handle: { title: 'Messages', parent: websiteCrumb }, element: <WebsiteMessagesPage /> },
    { path: ROUTES.WEBSITE_FAQS, handle: { title: 'FAQs', parent: websiteCrumb }, element: <WebsiteFaqsPage /> },
    { path: ROUTES.WEBSITE_TESTIMONIALS, handle: { title: 'Testimonials', parent: websiteCrumb }, element: <WebsiteTestimonialsPage /> },
  ],
}

const hospitalPages = [
  hospitalPage(ROUTES.APPOINTMENTS, AppointmentsPage, 'appointment:view', { title: 'Appointments' }),
  hospitalPage(ROUTES.NEW_APPOINTMENT, BookAppointmentPage, 'appointment:book', { title: 'New', parent: appointmentsCrumb }),
  hospitalPage(ROUTES.APPOINTMENT, AppointmentPage, 'appointment:view', { title: 'Ticket', parent: appointmentsCrumb }),
  hospitalPage(ROUTES.VISIT, VisitPage, 'vitals:record', { title: 'Visit', parent: appointmentsCrumb }),
  hospitalPage(ROUTES.CHECK_IN, CheckInPage, 'appointment:check-in', { title: 'Patient check-in' }),
  hospitalPage(ROUTES.PATIENTS, PatientsPage, 'record:view', { title: 'Patients' }),
  hospitalPage(ROUTES.PATIENT, PatientPage, 'record:view', { title: 'Patient', parent: patientsCrumb }),
  hospitalPage(ROUTES.REFERRALS, ReferralsPage, 'referral:view', { title: 'Referrals' }),
  hospitalPage(ROUTES.TASKS, TasksPage, undefined, { title: 'Tasks' }),
  hospitalPage(ROUTES.REMINDERS, RemindersPage, 'appointment:book', { title: 'Calls to make' }),
  hospitalPage(ROUTES.AUDIT, AuditPage, 'audit:view', { title: 'Audit log' }),
  hospitalPage(ROUTES.ADMISSIONS, AdmissionsPage, 'admission:view', { title: 'Admissions' }),
  hospitalPage(ROUTES.ADMISSION, AdmissionPage, 'admission:view', { title: 'Stay', parent: { label: 'Admissions', to: ROUTES.ADMISSIONS } }),
  hospitalPage(ROUTES.THEATRE, TheatrePage, 'surgery:view', { title: 'Operating theatre' }),
  hospitalPage(ROUTES.SURGERY, SurgeryPage, 'surgery:view', { title: 'Operation', parent: { label: 'Operating theatre', to: ROUTES.THEATRE } }),
  hospitalPage(ROUTES.IMPLANTS, ImplantsPage, 'surgery:work', { title: 'Implants', parent: { label: 'Operating theatre', to: ROUTES.THEATRE } }),
  hospitalPage(ROUTES.OPERATING_ROOMS, OperatingRoomsPage, 'theatre:setup', { title: 'Operating rooms' }),
  hospitalPage(ROUTES.WARD_BOARD, WardBoardPage, 'vitals:record', { title: 'Ward board' }),
  hospitalPage(ROUTES.HANDOVERS, HandoversPage, 'vitals:record', { title: 'Handovers', parent: { label: 'Ward board', to: ROUTES.WARD_BOARD } }),
  hospitalPage(ROUTES.MATERNITY, MaternityPage, 'vitals:record', { title: 'Pregnancies' }),
  hospitalPage(ROUTES.CERTIFICATES, CertificatesPage, 'record:view', { title: 'Certificates' }),
  hospitalPage(ROUTES.BEDS, BedsPage, 'admission:manage', { title: 'Beds' }),
  hospitalPage(ROUTES.DEPOSITS, DepositsPage, 'deposit:view', { title: 'Deposits' }),
  hospitalPage(ROUTES.DEPOSIT, DepositPage, 'deposit:view', { title: 'Patient', parent: { label: 'Deposits', to: ROUTES.DEPOSITS } }),
  hospitalPage(ROUTES.PHARMACY, PharmacyPage, 'pharmacy:dispense', { title: 'Pharmacy' }),
  hospitalPage(ROUTES.PHARMACY_SALE, PharmacySalePage, 'pharmacy:dispense', { title: 'Sale', parent: pharmacyCrumb }),
  hospitalPage(ROUTES.PRESCRIPTION, PrescriptionPage, 'pharmacy:dispense', { title: 'Prescription', parent: pharmacyCrumb }),
  hospitalPage(ROUTES.MEDICINES, MedicinesPage, 'medicine:manage', { title: 'Medicines' }),
  hospitalPage(ROUTES.MEDICINE, MedicinePage, 'medicine:manage', { title: 'Stock', parent: { label: 'Medicines', to: ROUTES.MEDICINES } }),
  hospitalPage(ROUTES.BATCH_PATIENTS, BatchPatientsPage, 'pharmacy:dispense', { title: 'Batch', parent: { label: 'Medicines', to: ROUTES.MEDICINES } }),
  hospitalPage(ROUTES.WRITE_OFFS, WriteOffsPage, 'medicine:manage', { title: 'Write-offs' }),
  hospitalPage(ROUTES.REVIEWS, ReviewsPage, 'safety:review', { title: 'To look at again' }),
  hospitalPage(ROUTES.MEDICINE_SAFETY, MedicineSafetyPage, 'medicine:manage', { title: 'Medicine safety' }),
  hospitalPage(ROUTES.CONTROLLED, ControlledPage, 'medicine:manage', { title: 'Controlled medicines' }),
  hospitalPage(ROUTES.REGISTER, RegisterPage, 'medicine:manage', { title: 'Register', parent: { label: 'Controlled medicines', to: ROUTES.CONTROLLED } }),
  hospitalPage(ROUTES.PURCHASES, PurchasesPage, 'purchase:view', { title: 'Purchases' }),
  hospitalPage(ROUTES.NEW_PURCHASE, NewPurchasePage, 'purchase:manage', { title: 'New order', parent: purchasesCrumb }),
  hospitalPage(ROUTES.PURCHASE, PurchasePage, 'purchase:view', { title: 'Order', parent: purchasesCrumb }),
  hospitalPage(ROUTES.NEW_DELIVERY, NewDeliveryPage, 'purchase:manage', { title: 'Add delivery', parent: purchasesCrumb }),
  hospitalPage(ROUTES.DELIVERY, DeliveryPage, 'purchase:view', { title: 'Delivery', parent: purchasesCrumb }),
  hospitalPage(ROUTES.SUPPLIERS, SuppliersPage, 'purchase:view', { title: 'Suppliers' }),
  hospitalPage(ROUTES.SUPPLIER, SupplierPage, 'purchase:view', { title: 'Supplier', parent: { label: 'Suppliers', to: ROUTES.SUPPLIERS } }),
  hospitalPage(ROUTES.LAB, LabPage, 'lab:view', { title: 'Laboratory' }),
  hospitalPage(ROUTES.LAB_TESTS, LabTestsPage, 'lab:tests', { title: 'Lab tests' }),
  hospitalPage(ROUTES.LAB_ORDER, LabOrderPage, 'lab:view', { title: 'Order', parent: { label: 'Laboratory', to: ROUTES.LAB } }),
  // Not in the doctors' menu: the red line above their pages leads here (layout/CriticalBanner.jsx).
  hospitalPage(ROUTES.CRITICAL, CriticalPage, ['lab:work', 'consultation:write'], { title: 'Critical results' }),
  hospitalPage(ROUTES.CONTROLS, ControlsPage, 'lab:tests', { title: 'Quality control' }),
  hospitalPage(ROUTES.CONTROL, ControlPage, 'lab:tests', { title: 'Control', parent: { label: 'Quality control', to: ROUTES.CONTROLS } }),
  hospitalPage(ROUTES.SEND_OUTS, SendOutsPage, 'lab:work', { title: 'Sent to other labs' }),
  hospitalPage(ROUTES.IMAGING, ImagingPage, 'imaging:view', { title: 'Radiology' }),
  hospitalPage(ROUTES.IMAGING_STUDIES, ImagingStudiesPage, 'imaging:studies', { title: 'X-rays and scans' }),
  hospitalPage(ROUTES.IMAGING_ORDER, ImagingOrderPage, 'imaging:view', { title: 'Order', parent: { label: 'Radiology', to: ROUTES.IMAGING } }),
  hospitalPage(ROUTES.PACKAGES, PackagesPage, 'billing:setup', { title: 'Check-up packages' }),
  hospitalPage(ROUTES.PACKAGE_SALES, PackageSalesPage, 'package:view', { title: 'Packages sold' }),
  hospitalPage(ROUTES.PACKAGE_SALE, PackageSalePage, 'package:view', { title: 'Package', parent: { label: 'Packages sold', to: ROUTES.PACKAGE_SALES } }),
  hospitalPage(ROUTES.BILLS, BillsPage, 'bill:view', { title: 'Bills' }),
  hospitalPage(ROUTES.BILL, BillPage, 'bill:view', { title: 'Receipt', parent: { label: 'Bills', to: ROUTES.BILLS } }),
  hospitalPage(ROUTES.BILLING_SETUP, BillingSetupPage, 'billing:setup', { title: 'Prices and tax' }),
  hospitalPage(ROUTES.REPORTS, ReportsPage, 'report:view', { title: 'Reports' }),
  hospitalPage(ROUTES.MONTHLY_FIGURES, MonthlyFiguresPage, 'figures:view', { title: 'Monthly figures' }),
  hospitalPage(ROUTES.ACCOUNTS, AccountsPage, 'accounts:manage', { title: 'Accounts' }),
  hospitalPage(ROUTES.BOOK_ACCOUNT, LedgerPage, 'accounts:manage', { title: 'Account', parent: accountsCrumb }),
  hospitalPage(ROUTES.NEW_JOURNAL_ENTRY, NewJournalEntryPage, 'accounts:manage', { title: 'New entry', parent: accountsCrumb }),
  hospitalPage(ROUTES.JOURNAL_ENTRY, JournalEntryPage, 'accounts:manage', { title: 'Entry', parent: accountsCrumb }),
  hospitalPage(ROUTES.LISTS, ListsPage, 'list:transfer', { title: 'Bring in lists' }),
  hospitalPage(ROUTES.LETTERHEAD, LetterheadPage, 'letterhead:manage', { title: 'Letterhead' }),
  websitePages,
  hospitalPage(ROUTES.LICENCES, LicencesPage, 'licence:manage', { title: 'Licences' }),
  hospitalPage(ROUTES.EMERGENCY, EmergencyPage, 'emergency:view', { title: 'Emergency' }),
  hospitalPage(ROUTES.EMERGENCY_VISIT, EmergencyVisitPage, 'emergency:view', { title: 'Patient', parent: { label: 'Emergency', to: ROUTES.EMERGENCY } }),
  hospitalPage(ROUTES.EMERGENCY_SETUP, EmergencySetupPage, 'emergency:setup', { title: 'Emergency' }),
  hospitalPage(ROUTES.AMBULANCES, AmbulancesPage, 'ambulance:view', { title: 'Ambulances' }),
  hospitalPage(ROUTES.AMBULANCE_TRIP, AmbulanceTripPage, 'ambulance:view', { title: 'Trip', parent: { label: 'Ambulances', to: ROUTES.AMBULANCES } }),
  hospitalPage(ROUTES.EQUIPMENT, EquipmentListPage, 'equipment:view', { title: 'Equipment' }),
  hospitalPage(ROUTES.EQUIPMENT_ITEM, EquipmentPage, 'equipment:view', { title: 'Register', parent: { label: 'Equipment', to: ROUTES.EQUIPMENT } }),
  hospitalPage(ROUTES.BLOOD, BloodBankPage, 'blood:view', { title: 'Blood bank' }),
  hospitalPage(ROUTES.BLOOD_SETUP, BloodSetupPage, 'blood:setup', { title: 'Blood bank settings' }),
  hospitalPage(ROUTES.BLOOD_REQUEST, BloodRequestPage, 'blood:work', { title: 'Request', parent: bloodCrumb }),
  hospitalPage(ROUTES.BLOOD_UNIT, BloodUnitPage, 'blood:work', { title: 'Unit', parent: { label: 'Blood bank', to: `${ROUTES.BLOOD}?view=units` } }),
  hospitalPage(ROUTES.BLOOD_DONOR, BloodDonorPage, 'blood:work', { title: 'Donor', parent: { label: 'Blood bank', to: `${ROUTES.BLOOD}?view=donors` } }),
  hospitalPage(ROUTES.REPORT_INCIDENT, ReportIncidentPage, undefined, { title: 'Report an incident' }),
  // Also for whoever was asked to look into one: the server shows them those only.
  hospitalPage(ROUTES.INCIDENTS, IncidentsPage, undefined, { title: 'Incidents' }),
  hospitalPage(ROUTES.INCIDENT, IncidentPage, undefined, { title: 'Incident', parent: { label: 'Incidents', to: ROUTES.INCIDENTS } }),
  hospitalPage(ROUTES.COMPLAINTS, ComplaintsPage, 'complaint:take', { title: 'Complaints and praise' }),
  hospitalPage(ROUTES.COMPLAINT, ComplaintPage, 'complaint:take', { title: 'What was said', parent: { label: 'Complaints and praise', to: ROUTES.COMPLAINTS } }),
  hospitalPage(ROUTES.STORE, StorePage, 'store:view', { title: 'General store' }),
  hospitalPage(ROUTES.STORE_ITEM, StoreItemPage, 'store:view', { title: 'Stock', parent: storeCrumb }),
  hospitalPage(ROUTES.STORE_DELIVERY, StoreDeliveryPage, 'store:manage', { title: 'Delivery', parent: storeCrumb }),
  hospitalPage(ROUTES.STORE_COUNT, StoreCountPage, 'store:manage', { title: 'Count', parent: storeCrumb }),
  hospitalPage(ROUTES.STORE_REQUESTS, StoreRequestsPage, ['store:ask', 'store:view'], { title: 'Store requests' }),
  hospitalPage(ROUTES.NEW_STORE_REQUEST, NewStoreRequestPage, 'store:ask', { title: 'New', parent: storeRequestsCrumb }),
  hospitalPage(ROUTES.STORE_REQUEST, StoreRequestPage, ['store:ask', 'store:view'], { title: 'Request', parent: storeRequestsCrumb }),
  hospitalPage(ROUTES.CLEANING, CleaningPage, 'cleaning:ask', { title: 'Cleaning' }),
  hospitalPage(ROUTES.MEALS, MealsPage, 'meal:serve', { title: 'Meals' }),
  hospitalPage(ROUTES.MEAL_TIMES, MealTimesPage, 'meal:setup', { title: 'Meal times' }),
  hospitalPage(ROUTES.INSURERS, InsurersPage, 'insurer:manage', { title: 'Insurers' }),
  hospitalPage(ROUTES.DOCTORS, DoctorsPage, 'doctor:view', { title: 'Doctors' }),
  hospitalPage(ROUTES.DOCTOR, DoctorPage, 'doctor:view', { title: 'Doctor', parent: { label: 'Doctors', to: ROUTES.DOCTORS } }),
  hospitalPage(ROUTES.WAITING_ROOM, WaitingRoomPage, 'doctor:manage', { title: 'Waiting room' }),
  hospitalPage(ROUTES.DEPARTMENTS, DepartmentsPage, 'department:manage', { title: 'Departments' }),
  hospitalPage(ROUTES.MY_WORK, MyWorkPage, undefined, { title: 'My work' }),
  hospitalPage(ROUTES.MY_SHARE, MySharePage, undefined, { title: 'Share of fees', parent: { label: 'My work', to: ROUTES.MY_WORK } }),
  hospitalPage(ROUTES.STAFF, StaffPage, 'staff:manage', { title: 'Staff' }),
  hospitalPage(ROUTES.STAFF_MEMBER, StaffMemberPage, 'hr:manage', { title: 'Staff details', parent: { label: 'Staff', to: ROUTES.STAFF } }),
  hospitalPage(ROUTES.ROSTER, RosterPage, 'hr:manage', { title: 'Roster' }),
  hospitalPage(ROUTES.ATTENDANCE, AttendancePage, 'hr:manage', { title: 'Attendance' }),
  hospitalPage(ROUTES.WORK_REPORTS, WorkReportsPage, 'hr:manage', { title: 'Work day reports' }),
  hospitalPage(ROUTES.LEAVE, LeavePage, 'hr:manage', { title: 'Leave' }),
  hospitalPage(ROUTES.PAYROLLS, PayrollsPage, 'payroll:manage', { title: 'Payroll' }),
  hospitalPage(ROUTES.PAYROLL, PayrollPage, 'payroll:manage', { title: 'Month', parent: { label: 'Payroll', to: ROUTES.PAYROLLS } }),
  hospitalPage(ROUTES.SHARES, SharesPage, 'payroll:manage', { title: 'Doctors’ shares' }),
  hospitalPage(ROUTES.SHARE, SharePage, 'payroll:manage', { title: 'Statement', parent: { label: 'Doctors’ shares', to: ROUTES.SHARES } }),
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
      { element: SITE_SLUG ? <AuthLayout /> : <MainLayout />, children: insideErrorBoundary(publicPages) },
      {
        element: <GuestRoute />,
        children: [{ element: <AuthLayout />, children: insideErrorBoundary(authPages) }],
      },
      { element: <AuthLayout />, children: insideErrorBoundary(emailedPages) },
      ...(SITE_SLUG ? [{ path: ROUTES.HOME, element: <Suspense fallback={<PageLoader fullScreen />}><HospitalSitePage /></Suspense>, children: sitePages }] : []),
      { path: ROUTES.ENTER, element: <EnterPage /> },
      {
        path: ROUTES.WEBSITE_PREVIEW,
        element: (
          <ProtectedRoute requireActiveHospital permission="website:manage">
            <Suspense fallback={<PageLoader fullScreen />}><WebsitePreviewPage /></Suspense>
          </ProtectedRoute>
        ),
        children: sitePages,
      },
      { path: ROUTES.BOARD, element: <Suspense fallback={null}><WaitingRoomScreen /></Suspense> },
      {
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader fullScreen />}>
              <AppLayout />
            </Suspense>
          </ProtectedRoute>
        ),
        children: insideErrorBoundary([...appPages, ...hospitalPages]),
      },
    ],
  },
])

export default router
