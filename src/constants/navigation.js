import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined'
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import CardMembershipOutlined from '@mui/icons-material/CardMembershipOutlined'
import ContactMailOutlined from '@mui/icons-material/ContactMailOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import LocalPharmacyOutlined from '@mui/icons-material/LocalPharmacyOutlined'
import MedicalServicesOutlined from '@mui/icons-material/MedicalServicesOutlined'
import MedicationOutlined from '@mui/icons-material/MedicationOutlined'
import BiotechOutlined from '@mui/icons-material/BiotechOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import PersonalInjuryOutlined from '@mui/icons-material/PersonalInjuryOutlined'
import PriceChangeOutlined from '@mui/icons-material/PriceChangeOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined'
import KingBedOutlined from '@mui/icons-material/KingBedOutlined'
import HealthAndSafetyOutlined from '@mui/icons-material/HealthAndSafetyOutlined'
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined'
import SavingsOutlined from '@mui/icons-material/SavingsOutlined'
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined'
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined'
import { MODULES } from './landing.js'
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

/**
 * The signed-in app's sidebar. `roles`, `permission` and `requireActiveHospital`
 * mirror the guards on each route in router/index.jsx, so nobody is shown a link
 * that would only bounce them elsewhere. Items with `soon` have no page yet; a
 * section's `note` is shown beside its label.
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
    label: 'Hospital',
    roles: HOSPITAL_ROLES,
    items: [
      { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: SpaceDashboardOutlined, requireActiveHospital: true },
      { label: 'Appointments', to: ROUTES.APPOINTMENTS, icon: EventAvailableOutlined, requireActiveHospital: true, permission: 'appointment:view' },
      { label: 'Patients', to: ROUTES.PATIENTS, icon: PersonalInjuryOutlined, requireActiveHospital: true, permission: 'patient:manage' },
      { label: 'Admissions', to: ROUTES.ADMISSIONS, icon: KingBedOutlined, requireActiveHospital: true, permission: 'admission:view' },
      { label: 'Beds', to: ROUTES.BEDS, icon: MeetingRoomOutlined, requireActiveHospital: true, permission: 'admission:manage' },
      { label: 'Pharmacy', to: ROUTES.PHARMACY, icon: LocalPharmacyOutlined, requireActiveHospital: true, permission: 'pharmacy:dispense' },
      { label: 'Medicines', to: ROUTES.MEDICINES, icon: MedicationOutlined, requireActiveHospital: true, permission: 'medicine:manage' },
      { label: 'Laboratory', to: ROUTES.LAB, icon: ScienceOutlined, requireActiveHospital: true, permission: 'lab:view', end: true },
      { label: 'Lab tests', to: ROUTES.LAB_TESTS, icon: BiotechOutlined, requireActiveHospital: true, permission: 'lab:tests' },
      { label: 'Bills', to: ROUTES.BILLS, icon: ReceiptLongOutlined, requireActiveHospital: true, permission: 'bill:view' },
      { label: 'Deposits', to: ROUTES.DEPOSITS, icon: SavingsOutlined, requireActiveHospital: true, permission: 'deposit:view' },
      { label: 'Reports', to: ROUTES.REPORTS, icon: AssessmentOutlined, requireActiveHospital: true, permission: 'report:view' },
      { label: 'Doctors', to: ROUTES.DOCTORS, icon: MedicalServicesOutlined, requireActiveHospital: true, permission: 'doctor:view' },
      { label: 'Departments', to: ROUTES.DEPARTMENTS, icon: ApartmentOutlined, requireActiveHospital: true, permission: 'department:manage' },
      { label: 'Prices and tax', to: ROUTES.BILLING_SETUP, icon: PriceChangeOutlined, requireActiveHospital: true, permission: 'billing:setup' },
      { label: 'Insurers', to: ROUTES.INSURERS, icon: HealthAndSafetyOutlined, requireActiveHospital: true, permission: 'insurer:manage' },
      { label: 'Staff', to: ROUTES.STAFF, icon: BadgeOutlined, requireActiveHospital: true, permission: 'staff:manage' },
      { label: 'Verification', to: ROUTES.KYB, icon: VerifiedUserOutlined },
    ],
  },
  {
    label: 'Modules',
    note: 'Coming soon',
    roles: HOSPITAL_ROLES,
    requireActiveHospital: true,
    items: MODULES.filter((module) => !module.to).map(({ title, icon }) => ({ label: title, icon, soon: true })),
  },
]
