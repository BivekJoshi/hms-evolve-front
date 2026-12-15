import KingBedOutlined from '@mui/icons-material/KingBedOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FolderSharedOutlined from '@mui/icons-material/FolderSharedOutlined'
import MedicationOutlined from '@mui/icons-material/MedicationOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import PolicyOutlined from '@mui/icons-material/PolicyOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import { ROUTES } from './routes.js'

/** `to` and `permission` are set once a module is built: the app then links to it instead of "coming soon". */
export const MODULES = [
  {
    icon: KingBedOutlined,
    title: 'Admissions and beds',
    text: 'Admit, transfer and discharge patients, and see bed status across every ward.',
    to: ROUTES.ADMISSIONS,
    permission: 'admission:view',
  },
  {
    icon: EventAvailableOutlined,
    title: 'Appointments',
    text: 'Book outpatient visits by doctor, print a ticket, and run the queue by token number.',
    to: ROUTES.APPOINTMENTS,
    permission: 'appointment:view',
  },
  {
    icon: FolderSharedOutlined,
    title: 'Patient records',
    text: 'Keep history, diagnoses, prescriptions and notes together in one record per patient.',
    to: ROUTES.APPOINTMENTS,
    permission: 'consultation:write',
  },
  {
    icon: MedicationOutlined,
    title: 'Pharmacy and stock',
    text: 'Dispense against prescriptions and get an alert before a medicine runs low.',
    to: ROUTES.MEDICINES,
    permission: 'medicine:manage',
  },
  {
    icon: ScienceOutlined,
    title: 'Laboratory',
    text: "Order tests, enter results and have them appear in the patient's record.",
    to: ROUTES.LAB,
    permission: 'lab:view',
  },
  {
    icon: ReceiptLongOutlined,
    title: 'Billing',
    text: "Take payments before the visit, add your hospital's taxes, print receipts, and close the till each day.",
    to: ROUTES.BILLS,
    permission: 'bill:view',
  },
  {
    icon: PolicyOutlined,
    title: 'Insurance',
    text: 'Track each insurance claim through to payment.',
  },
]

export const JOURNEY_STEPS = [
  { title: 'Register', text: 'The front desk creates a record, or finds the existing one by phone or ID.' },
  { title: 'Triage', text: 'A nurse records vitals and sets the priority.' },
  { title: 'Consult', text: 'The doctor reads the history, orders tests and prescribes.' },
  { title: 'Admit', text: 'Assign a bed and the ward board updates for every department.' },
  { title: 'Discharge', text: 'Summary, final bill and follow-up appointment, done together.' },
]
