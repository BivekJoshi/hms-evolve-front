import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import CardMembershipOutlined from '@mui/icons-material/CardMembershipOutlined'
import ContactMailOutlined from '@mui/icons-material/ContactMailOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import LocalPharmacyOutlined from '@mui/icons-material/LocalPharmacyOutlined'
import MedicalServicesOutlined from '@mui/icons-material/MedicalServicesOutlined'
import MedicationOutlined from '@mui/icons-material/MedicationOutlined'
import BalanceOutlined from '@mui/icons-material/BalanceOutlined'
import CrisisAlertOutlined from '@mui/icons-material/CrisisAlertOutlined'
import GppMaybeOutlined from '@mui/icons-material/GppMaybeOutlined'
import LockOutlined from '@mui/icons-material/LockOutlined'
import DeleteSweepOutlined from '@mui/icons-material/DeleteSweepOutlined'
import RateReviewOutlined from '@mui/icons-material/RateReviewOutlined'
import HandymanOutlined from '@mui/icons-material/HandymanOutlined'
import FeedOutlined from '@mui/icons-material/FeedOutlined'
import WorkspacePremiumOutlined from '@mui/icons-material/WorkspacePremiumOutlined'
import OutboxOutlined from '@mui/icons-material/OutboxOutlined'
import BiotechOutlined from '@mui/icons-material/BiotechOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined'
import ImageSearchOutlined from '@mui/icons-material/ImageSearchOutlined'
import AssignmentIndOutlined from '@mui/icons-material/AssignmentIndOutlined'
import PersonalInjuryOutlined from '@mui/icons-material/PersonalInjuryOutlined'
import PriceChangeOutlined from '@mui/icons-material/PriceChangeOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined'
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined'
import TvOutlined from '@mui/icons-material/TvOutlined'
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined'
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined'
import PhoneForwardedOutlined from '@mui/icons-material/PhoneForwardedOutlined'
import ManageSearchOutlined from '@mui/icons-material/ManageSearchOutlined'
import WorkHistoryOutlined from '@mui/icons-material/WorkHistoryOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import PunchClockOutlined from '@mui/icons-material/PunchClockOutlined'
import BeachAccessOutlined from '@mui/icons-material/BeachAccessOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ContentCutOutlined from '@mui/icons-material/ContentCutOutlined'
import DoorSlidingOutlined from '@mui/icons-material/DoorSlidingOutlined'
import KingBedOutlined from '@mui/icons-material/KingBedOutlined'
import ForwardToInboxOutlined from '@mui/icons-material/ForwardToInboxOutlined'
import HealthAndSafetyOutlined from '@mui/icons-material/HealthAndSafetyOutlined'
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined'
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined'
import SavingsOutlined from '@mui/icons-material/SavingsOutlined'
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined'
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined'
import { HOSPITAL_ROLES, PLATFORM_ROLES } from './roles.js'
import { ROUTES } from './routes.js'

// Section links point at the landing page, so they work from any route.
export const NAV_LINKS = [
  { label: 'Modules', to: '/#modules' },
  { label: 'How it works', to: '/#journey' },
  { label: 'Contact', to: '/#book-demo' },
]

export const FOOTER_LINKS = [
  { label: 'Modules', to: '/#modules' },
  { label: 'How it works', to: '/#journey' },
  { label: 'Book a demo', to: '/#book-demo' },
]

/** A hospital's page: only once the hospital is verified, and for people with this permission. */
const hospitalItem = (label, to, icon, permission, more) => ({ label, to, icon, permission, requireActiveHospital: true, ...more })

/**
 * The signed-in app's sidebar, grouped by the work it is for. `roles`, `permission`
 * and `requireActiveHospital` mirror the guards on each route in router/index.jsx,
 * so nobody is shown a link that would only bounce them elsewhere. The first
 * section needs no heading.
 */
export const APP_NAV = [
  {
    label: 'Platform',
    roles: PLATFORM_ROLES,
    items: [
      { label: 'Verifications', to: ROUTES.ADMIN_KYB, icon: FactCheckOutlined, permission: 'verification:review' },
      { label: 'Plans', to: ROUTES.ADMIN_PLANS, icon: CardMembershipOutlined, permission: 'plan:manage' },
      { label: 'Demo requests', to: ROUTES.ADMIN_DEMOS, icon: ContactMailOutlined, permission: 'demo:answer' },
    ],
  },
  {
    label: 'Overview',
    hideLabel: true,
    roles: HOSPITAL_ROLES,
    items: [hospitalItem('Dashboard', ROUTES.DASHBOARD, SpaceDashboardOutlined), hospitalItem('Tasks', ROUTES.TASKS, TaskAltOutlined), hospitalItem('My work', ROUTES.MY_WORK, WorkHistoryOutlined)],
  },
  {
    label: 'Patients',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Appointments', ROUTES.APPOINTMENTS, EventAvailableOutlined, 'appointment:view'),
      hospitalItem('Calls to make', ROUTES.REMINDERS, PhoneForwardedOutlined, 'appointment:book'),
      hospitalItem('Patients', ROUTES.PATIENTS, PersonalInjuryOutlined, 'record:view'),
      hospitalItem('Referrals', ROUTES.REFERRALS, ForwardToInboxOutlined, 'referral:view'),
      hospitalItem('Admissions', ROUTES.ADMISSIONS, KingBedOutlined, 'admission:view'),
      hospitalItem('Ward board', ROUTES.WARD_BOARD, AssignmentIndOutlined, 'vitals:record'),
      hospitalItem('Operating theatre', ROUTES.THEATRE, ContentCutOutlined, 'surgery:view'),
      hospitalItem('Beds', ROUTES.BEDS, MeetingRoomOutlined, 'admission:manage'),
    ],
  },
  {
    label: 'Pharmacy and tests',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Pharmacy', ROUTES.PHARMACY, LocalPharmacyOutlined, 'pharmacy:dispense'),
      hospitalItem('Medicines', ROUTES.MEDICINES, MedicationOutlined, 'medicine:manage'),
      hospitalItem('Write-offs', ROUTES.WRITE_OFFS, DeleteSweepOutlined, 'medicine:manage'),
      hospitalItem('To look at again', ROUTES.REVIEWS, RateReviewOutlined, 'safety:review'),
      hospitalItem('Medicine safety', ROUTES.MEDICINE_SAFETY, GppMaybeOutlined, 'medicine:manage'),
      hospitalItem('Controlled medicines', ROUTES.CONTROLLED, LockOutlined, 'medicine:manage'),
      hospitalItem('Purchases', ROUTES.PURCHASES, LocalShippingOutlined, 'purchase:view'),
      hospitalItem('Suppliers', ROUTES.SUPPLIERS, StorefrontOutlined, 'purchase:view'),
      hospitalItem('Laboratory', ROUTES.LAB, ScienceOutlined, 'lab:view', { end: true }),
      hospitalItem('Critical results', ROUTES.CRITICAL, CrisisAlertOutlined, 'lab:work'),
      hospitalItem('Sent to other labs', ROUTES.SEND_OUTS, OutboxOutlined, 'lab:work'),
      hospitalItem('Quality control', ROUTES.CONTROLS, BalanceOutlined, 'lab:tests'),
      hospitalItem('Lab tests', ROUTES.LAB_TESTS, BiotechOutlined, 'lab:tests'),
      hospitalItem('Radiology', ROUTES.IMAGING, MonitorHeartOutlined, 'imaging:view', { end: true }),
      hospitalItem('X-rays and scans', ROUTES.IMAGING_STUDIES, ImageSearchOutlined, 'imaging:studies'),
    ],
  },
  {
    label: 'Money',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Bills', ROUTES.BILLS, ReceiptLongOutlined, 'bill:view'),
      hospitalItem('Deposits', ROUTES.DEPOSITS, SavingsOutlined, 'deposit:view'),
      hospitalItem('Reports', ROUTES.REPORTS, AssessmentOutlined, 'report:view'),
      hospitalItem('Accounts', ROUTES.ACCOUNTS, AccountBalanceOutlined, 'accounts:manage'),
    ],
  },
  {
    label: 'Staff',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Staff', ROUTES.STAFF, BadgeOutlined, 'staff:manage'),
      hospitalItem('Roster', ROUTES.ROSTER, CalendarMonthOutlined, 'hr:manage'),
      hospitalItem('Attendance', ROUTES.ATTENDANCE, PunchClockOutlined, 'hr:manage'),
      hospitalItem('Leave', ROUTES.LEAVE, BeachAccessOutlined, 'hr:manage'),
      hospitalItem('Payroll', ROUTES.PAYROLLS, PaymentsOutlined, 'payroll:manage'),
    ],
  },
  {
    label: 'Hospital',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Doctors', ROUTES.DOCTORS, MedicalServicesOutlined, 'doctor:view'),
      hospitalItem('Waiting room', ROUTES.WAITING_ROOM, TvOutlined, 'doctor:manage'),
      hospitalItem('Departments', ROUTES.DEPARTMENTS, ApartmentOutlined, 'department:manage'),
      hospitalItem('Operating rooms', ROUTES.OPERATING_ROOMS, DoorSlidingOutlined, 'theatre:setup'),
      hospitalItem('Prices and tax', ROUTES.BILLING_SETUP, PriceChangeOutlined, 'billing:setup'),
      hospitalItem('Insurers', ROUTES.INSURERS, HealthAndSafetyOutlined, 'insurer:manage'),
      hospitalItem('Equipment', ROUTES.EQUIPMENT, HandymanOutlined, 'equipment:view'),
      hospitalItem('Licences', ROUTES.LICENCES, WorkspacePremiumOutlined, 'licence:manage'),
      hospitalItem('Letterhead', ROUTES.LETTERHEAD, FeedOutlined, 'letterhead:manage'),
      hospitalItem('Audit log', ROUTES.AUDIT, ManageSearchOutlined, 'audit:view'),
      // Until the hospital is verified everyone is sent here; afterwards only the admin has a use for it.
      { label: 'Verification', to: ROUTES.KYB, icon: VerifiedUserOutlined, permissionOnceActive: 'kyb:manage' },
    ],
  },
]
