import AirportShuttleOutlined from '@mui/icons-material/AirportShuttleOutlined'
import EmergencyOutlined from '@mui/icons-material/EmergencyOutlined'
import AddOutlined from '@mui/icons-material/AddOutlined'
import BloodtypeOutlined from '@mui/icons-material/BloodtypeOutlined'
import FeedbackOutlined from '@mui/icons-material/FeedbackOutlined'
import ReportProblemOutlined from '@mui/icons-material/ReportProblemOutlined'
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined'
import ApprovalOutlined from '@mui/icons-material/ApprovalOutlined'
import PregnantWomanOutlined from '@mui/icons-material/PregnantWomanOutlined'
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import ChecklistOutlined from '@mui/icons-material/ChecklistOutlined'
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import CardMembershipOutlined from '@mui/icons-material/CardMembershipOutlined'
import CategoryOutlined from '@mui/icons-material/CategoryOutlined'
import ContactMailOutlined from '@mui/icons-material/ContactMailOutlined'
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined'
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
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined'
import HandymanOutlined from '@mui/icons-material/HandymanOutlined'
import FeedOutlined from '@mui/icons-material/FeedOutlined'
import WorkspacePremiumOutlined from '@mui/icons-material/WorkspacePremiumOutlined'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'
import OutboxOutlined from '@mui/icons-material/OutboxOutlined'
import BiotechOutlined from '@mui/icons-material/BiotechOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined'
import ImageSearchOutlined from '@mui/icons-material/ImageSearchOutlined'
import AssignmentIndOutlined from '@mui/icons-material/AssignmentIndOutlined'
import PersonalInjuryOutlined from '@mui/icons-material/PersonalInjuryOutlined'
import QrCodeScannerOutlined from '@mui/icons-material/QrCodeScannerOutlined'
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
import PercentOutlined from '@mui/icons-material/PercentOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ContentCutOutlined from '@mui/icons-material/ContentCutOutlined'
import DoorSlidingOutlined from '@mui/icons-material/DoorSlidingOutlined'
import KingBedOutlined from '@mui/icons-material/KingBedOutlined'
import ForwardToInboxOutlined from '@mui/icons-material/ForwardToInboxOutlined'
import HealthAndSafetyOutlined from '@mui/icons-material/HealthAndSafetyOutlined'
import HomeOutlined from '@mui/icons-material/HomeOutlined'
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined'
import SummarizeOutlined from '@mui/icons-material/SummarizeOutlined'
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined'
import SavingsOutlined from '@mui/icons-material/SavingsOutlined'
import SettingsOutlined from '@mui/icons-material/SettingsOutlined'
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined'
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined'
import FormatQuoteOutlined from '@mui/icons-material/FormatQuoteOutlined'
import LanguageOutlined from '@mui/icons-material/LanguageOutlined'
import QuizOutlined from '@mui/icons-material/QuizOutlined'
import MailOutlined from '@mui/icons-material/MailOutlined'
import WebOutlined from '@mui/icons-material/WebOutlined'
import PaletteOutlined from '@mui/icons-material/PaletteOutlined'
import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import NewspaperOutlined from '@mui/icons-material/NewspaperOutlined'
import PhotoLibraryOutlined from '@mui/icons-material/PhotoLibraryOutlined'
import LinkOutlined from '@mui/icons-material/LinkOutlined'
import CleaningServicesOutlined from '@mui/icons-material/CleaningServicesOutlined'
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined'
import RestaurantOutlined from '@mui/icons-material/RestaurantOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import ShoppingBasketOutlined from '@mui/icons-material/ShoppingBasketOutlined'
import { HOSPITAL_ROLES, PLATFORM_ROLES } from './roles.js'
import { newEntryPath, ROUTES } from './routes.js'

// Section links point at the landing page, so they work from any route.
/** The bar over our public pages, in pixels: what stands still under it starts there. */
export const NAV_HEIGHT = 64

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
 * The sidebar's four main heads. Home is the daily work, Settings what is set up
 * once and then rarely opened, Control who works here and what they did, and
 * Others the rest. A head with nothing in it for this person is not shown.
 */
export const NAV_GROUPS = [
  { key: 'home', label: 'Home', icon: HomeOutlined },
  { key: 'settings', label: 'Settings', icon: SettingsOutlined },
  { key: 'control', label: 'Control', icon: AdminPanelSettingsOutlined },
  { key: 'others', label: 'Others', icon: CategoryOutlined },
]

/**
 * The signed-in app's sidebar: sections, each under one of the heads above (`group`).
 * `roles`, `permission` and `requireActiveHospital` mirror the guards on each route
 * in router/index.jsx, so nobody is shown a link that would only bounce them
 * elsewhere. `hideLabel`: the head above it says enough.
 */
export const APP_NAV = [
  {
    group: 'home',
    label: 'Platform',
    hideLabel: true,
    roles: PLATFORM_ROLES,
    items: [
      { label: 'Verifications', to: ROUTES.ADMIN_KYB, icon: FactCheckOutlined, permission: 'verification:review' },
      { label: 'Demo requests', to: ROUTES.ADMIN_DEMOS, icon: ContactMailOutlined, permission: 'demo:answer' },
    ],
  },
  {
    group: 'settings',
    label: 'Settings',
    hideLabel: true,
    roles: PLATFORM_ROLES,
    items: [{ label: 'Plans', to: ROUTES.ADMIN_PLANS, icon: CardMembershipOutlined, permission: 'plan:manage' }],
  },
  {
    group: 'home',
    label: 'Overview',
    hideLabel: true,
    roles: HOSPITAL_ROLES,
    items: [hospitalItem('Dashboard', ROUTES.DASHBOARD, SpaceDashboardOutlined), hospitalItem('Tasks', ROUTES.TASKS, TaskAltOutlined), hospitalItem('My work', ROUTES.MY_WORK, WorkHistoryOutlined)],
  },
  {
    group: 'home',
    label: 'Patients',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Appointments', ROUTES.APPOINTMENTS, EventAvailableOutlined, 'appointment:view'),
      hospitalItem('Emergency', ROUTES.EMERGENCY, EmergencyOutlined, 'emergency:view'),
      hospitalItem('Ambulances', ROUTES.AMBULANCES, AirportShuttleOutlined, 'ambulance:view'),
      hospitalItem('Patient check-in', ROUTES.CHECK_IN, QrCodeScannerOutlined, 'appointment:check-in'),
      hospitalItem('Calls to make', ROUTES.REMINDERS, PhoneForwardedOutlined, 'appointment:book'),
      hospitalItem('Patients', ROUTES.PATIENTS, PersonalInjuryOutlined, 'record:view'),
      // Not a setting: the front desk looks up who sees patients when, and time off is entered here.
      hospitalItem('Doctors', ROUTES.DOCTORS, MedicalServicesOutlined, 'doctor:view'),
      hospitalItem('Referrals', ROUTES.REFERRALS, ForwardToInboxOutlined, 'referral:view'),
      hospitalItem('Admissions', ROUTES.ADMISSIONS, KingBedOutlined, 'admission:view'),
      hospitalItem('Ward board', ROUTES.WARD_BOARD, AssignmentIndOutlined, 'vitals:record'),
      hospitalItem('Operating theatre', ROUTES.THEATRE, ContentCutOutlined, 'surgery:view'),
      hospitalItem('Pregnancies', ROUTES.MATERNITY, PregnantWomanOutlined, 'vitals:record'),
      hospitalItem('Certificates', ROUTES.CERTIFICATES, ApprovalOutlined, 'record:view'),
      hospitalItem('Beds', ROUTES.BEDS, MeetingRoomOutlined, 'admission:manage'),
    ],
  },
  {
    group: 'home',
    label: 'Pharmacy',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Pharmacy', ROUTES.PHARMACY, LocalPharmacyOutlined, 'pharmacy:dispense'),
      hospitalItem('Medicines', ROUTES.MEDICINES, MedicationOutlined, 'medicine:manage'),
      hospitalItem('Write-offs', ROUTES.WRITE_OFFS, DeleteSweepOutlined, 'medicine:manage'),
      hospitalItem('To look at again', ROUTES.REVIEWS, RateReviewOutlined, 'safety:review'),
      hospitalItem('Controlled medicines', ROUTES.CONTROLLED, LockOutlined, 'medicine:manage'),
      hospitalItem('Purchases', ROUTES.PURCHASES, LocalShippingOutlined, 'purchase:view'),
      hospitalItem('Suppliers', ROUTES.SUPPLIERS, StorefrontOutlined, 'purchase:view'),
    ],
  },
  {
    group: 'home',
    label: 'Store and services',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('General store', ROUTES.STORE, Inventory2Outlined, 'store:view', { end: true }),
      hospitalItem('Store requests', ROUTES.STORE_REQUESTS, ShoppingBasketOutlined, 'store:ask'),
      hospitalItem('Cleaning', ROUTES.CLEANING, CleaningServicesOutlined, 'cleaning:ask'),
      hospitalItem('Meals', ROUTES.MEALS, RestaurantOutlined, 'meal:serve'),
    ],
  },
  {
    group: 'home',
    label: 'Tests',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Laboratory', ROUTES.LAB, ScienceOutlined, 'lab:view', { end: true }),
      hospitalItem('Critical results', ROUTES.CRITICAL, CrisisAlertOutlined, 'lab:work'),
      hospitalItem('Sent to other labs', ROUTES.SEND_OUTS, OutboxOutlined, 'lab:work'),
      hospitalItem('Quality control', ROUTES.CONTROLS, BalanceOutlined, 'lab:tests'),
      hospitalItem('Radiology', ROUTES.IMAGING, MonitorHeartOutlined, 'imaging:view', { end: true }),
      hospitalItem('Packages sold', ROUTES.PACKAGE_SALES, ChecklistOutlined, 'package:view'),
      hospitalItem('Blood bank', ROUTES.BLOOD, BloodtypeOutlined, 'blood:view', { end: true }),
    ],
  },
  {
    group: 'home',
    label: 'Money',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Bills', ROUTES.BILLS, ReceiptLongOutlined, 'bill:view'),
      hospitalItem('Deposits', ROUTES.DEPOSITS, SavingsOutlined, 'deposit:view'),
      hospitalItem('Reports', ROUTES.REPORTS, AssessmentOutlined, 'report:view'),
      hospitalItem('Monthly figures', ROUTES.MONTHLY_FIGURES, SummarizeOutlined, 'figures:view'),
      hospitalItem('Accounts', ROUTES.ACCOUNTS, AccountBalanceOutlined, 'accounts:manage'),
    ],
  },
  {
    group: 'settings',
    label: 'Settings',
    hideLabel: true,
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Departments', ROUTES.DEPARTMENTS, ApartmentOutlined, 'department:manage'),
      hospitalItem('Waiting room', ROUTES.WAITING_ROOM, TvOutlined, 'doctor:manage'),
      hospitalItem('Operating rooms', ROUTES.OPERATING_ROOMS, DoorSlidingOutlined, 'theatre:setup'),
      hospitalItem('Emergency', ROUTES.EMERGENCY_SETUP, EmergencyOutlined, 'emergency:setup'),
      hospitalItem('Prices and tax', ROUTES.BILLING_SETUP, PriceChangeOutlined, 'billing:setup'),
      hospitalItem('Check-up packages', ROUTES.PACKAGES, ChecklistOutlined, 'billing:setup', { end: true }),
      hospitalItem('Insurers', ROUTES.INSURERS, HealthAndSafetyOutlined, 'insurer:manage'),
      hospitalItem('Lab tests', ROUTES.LAB_TESTS, BiotechOutlined, 'lab:tests'),
      hospitalItem('X-rays and scans', ROUTES.IMAGING_STUDIES, ImageSearchOutlined, 'imaging:studies'),
      hospitalItem('Blood bank settings', ROUTES.BLOOD_SETUP, BloodtypeOutlined, 'blood:setup'),
      hospitalItem('Meal times', ROUTES.MEAL_TIMES, ScheduleOutlined, 'meal:setup'),
      hospitalItem('Medicine safety', ROUTES.MEDICINE_SAFETY, GppMaybeOutlined, 'medicine:manage'),
      hospitalItem('Letterhead', ROUTES.LETTERHEAD, FeedOutlined, 'letterhead:manage'),
      hospitalItem('Bring in lists', ROUTES.LISTS, UploadFileOutlined, 'list:transfer'),
      // Until the hospital is verified everyone is sent here; afterwards only the admin has a use for it.
      { label: 'Verification', to: ROUTES.KYB, icon: VerifiedUserOutlined, permissionOnceActive: 'kyb:manage' },
    ],
  },
  {
    group: 'control',
    label: 'Control',
    hideLabel: true,
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Staff', ROUTES.STAFF, BadgeOutlined, 'staff:manage'),
      hospitalItem('Roster', ROUTES.ROSTER, CalendarMonthOutlined, 'hr:manage'),
      hospitalItem('Attendance', ROUTES.ATTENDANCE, PunchClockOutlined, 'hr:manage'),
      hospitalItem('Work day reports', ROUTES.WORK_REPORTS, EditNoteOutlined, 'hr:manage'),
      hospitalItem('Leave', ROUTES.LEAVE, BeachAccessOutlined, 'hr:manage'),
      hospitalItem('Payroll', ROUTES.PAYROLLS, PaymentsOutlined, 'payroll:manage'),
      hospitalItem('Doctors’ shares', ROUTES.SHARES, PercentOutlined, 'payroll:manage'),
      hospitalItem('Incidents', ROUTES.INCIDENTS, ReportProblemOutlined, 'incident:manage'),
      hospitalItem('Complaints', ROUTES.COMPLAINTS, FeedbackOutlined, 'complaint:answer'),
      hospitalItem('Audit log', ROUTES.AUDIT, ManageSearchOutlined, 'audit:view'),
    ],
  },
  {
    group: 'others',
    label: 'Others',
    hideLabel: true,
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Equipment', ROUTES.EQUIPMENT, HandymanOutlined, 'equipment:view'),
      hospitalItem('Report an incident', ROUTES.REPORT_INCIDENT, ReportProblemOutlined),
      // Whoever answers them has them under Control.
      hospitalItem('Complaints and praise', ROUTES.COMPLAINTS, FeedbackOutlined, 'complaint:take', { unless: 'complaint:answer' }),
      hospitalItem('Licences', ROUTES.LICENCES, WorkspacePremiumOutlined, 'licence:manage'),
    ],
  },
  {
    group: 'others',
    label: 'Website',
    roles: HOSPITAL_ROLES,
    items: [
      hospitalItem('Web page', ROUTES.WEBSITE, LanguageOutlined, 'website:manage', { end: true }),
      hospitalItem('Messages', ROUTES.WEBSITE_MESSAGES, MailOutlined, 'website:manage'),
      hospitalItem('Look', ROUTES.WEBSITE_LOOK, PaletteOutlined, 'website:manage'),
      hospitalItem('Front page', ROUTES.WEBSITE_FRONT, WebOutlined, 'website:manage'),
      hospitalItem('Pages', ROUTES.WEBSITE_PAGES, ArticleOutlined, 'website:manage'),
      hospitalItem('News', ROUTES.WEBSITE_POSTS, NewspaperOutlined, 'website:manage'),
      hospitalItem('FAQs', ROUTES.WEBSITE_FAQS, QuizOutlined, 'website:manage'),
      hospitalItem('Testimonials', ROUTES.WEBSITE_TESTIMONIALS, FormatQuoteOutlined, 'website:manage'),
      hospitalItem('Pictures and files', ROUTES.WEBSITE_FILES, PhotoLibraryOutlined, 'website:manage'),
      hospitalItem('Menu and links', ROUTES.WEBSITE_LINKS, LinkOutlined, 'website:manage'),
    ],
  },
]

/** What people start most often, for the quick search (layout/QuickSearch.jsx). Guarded like the pages above. */
export const APP_ACTIONS = [
  hospitalItem('New appointment', ROUTES.NEW_APPOINTMENT, AddOutlined, 'appointment:book'),
  hospitalItem('Sell without a prescription', ROUTES.PHARMACY_SALE, AddOutlined, 'pharmacy:dispense'),
  hospitalItem('New purchase order', ROUTES.NEW_PURCHASE, AddOutlined, 'purchase:manage'),
  hospitalItem('Add delivery', ROUTES.NEW_DELIVERY, AddOutlined, 'purchase:manage'),
  hospitalItem('Ask the store for something', ROUTES.NEW_STORE_REQUEST, AddOutlined, 'store:ask'),
  hospitalItem('New journal entry', newEntryPath('GENERAL'), AddOutlined, 'accounts:manage'),
  hospitalItem('Find an implant', ROUTES.IMPLANTS, ManageSearchOutlined, 'surgery:work'),
]

/** In the menu under the person's name, not in the sidebar. */
export const ACCOUNT_PAGE = { label: 'Your account', to: ROUTES.ACCOUNT, icon: ManageAccountsOutlined }
