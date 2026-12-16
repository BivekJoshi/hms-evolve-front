import KingBedOutlined from '@mui/icons-material/KingBedOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FolderSharedOutlined from '@mui/icons-material/FolderSharedOutlined'
import MedicationOutlined from '@mui/icons-material/MedicationOutlined'
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'

/** What the product covers, for the landing page. */
export const MODULES = [
  {
    icon: KingBedOutlined,
    title: 'Admissions and beds',
    text: 'Admit, transfer and discharge patients, and see bed status across every ward.',
  },
  {
    icon: EventAvailableOutlined,
    title: 'Appointments',
    text: 'Book outpatient visits by doctor, print a ticket, and run the queue by token number.',
  },
  {
    icon: FolderSharedOutlined,
    title: 'Patient records',
    text: 'Keep history, diagnoses, prescriptions and notes together in one record per patient.',
  },
  {
    icon: MedicationOutlined,
    title: 'Pharmacy and stock',
    text: 'Dispense against prescriptions and get an alert before a medicine runs low.',
  },
  {
    icon: ScienceOutlined,
    title: 'Laboratory',
    text: "Order tests, enter results and have them appear in the patient's record.",
  },
  {
    icon: MonitorHeartOutlined,
    title: 'Radiology',
    text: 'Order X-rays, ultrasounds and scans, write the report, and print it for the patient.',
  },
  {
    icon: ReceiptLongOutlined,
    title: 'Billing',
    text: "Take payments before the visit, add your hospital's taxes, print receipts, and close the till each day.",
  },
]

export const JOURNEY_STEPS = [
  { title: 'Register', text: 'The front desk creates a record, or finds the existing one by phone or ID.' },
  { title: 'Triage', text: 'A nurse records vitals and sets the priority.' },
  { title: 'Consult', text: 'The doctor reads the history, orders tests and prescribes.' },
  { title: 'Admit', text: 'Assign a bed and the ward board updates for every department.' },
  { title: 'Discharge', text: 'Summary, final bill and follow-up appointment, done together.' },
]
