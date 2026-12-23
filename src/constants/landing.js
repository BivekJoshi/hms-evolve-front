import KingBedOutlined from '@mui/icons-material/KingBedOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FolderSharedOutlined from '@mui/icons-material/FolderSharedOutlined'
import MedicationOutlined from '@mui/icons-material/MedicationOutlined'
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'

/**
 * What the product covers, for the landing page. `part` is what a department has at the
 * bedside: it names the part of the bed with this `id` (components/landing/story/bedModel.js).
 */
export const MODULES = [
  {
    icon: KingBedOutlined,
    id: 'beds',
    part: 'The bed',
    title: 'Admissions and beds',
    text: 'Admit, transfer and discharge patients, and see bed status across every ward.',
  },
  {
    icon: EventAvailableOutlined,
    id: 'appointments',
    part: 'The token',
    title: 'Appointments',
    text: 'Book outpatient visits by doctor, print a ticket, and run the queue by token number.',
  },
  {
    icon: FolderSharedOutlined,
    id: 'records',
    part: 'The chart',
    title: 'Patient records',
    text: 'Keep history, diagnoses, prescriptions and notes together in one record per patient.',
  },
  {
    icon: MedicationOutlined,
    id: 'pharmacy',
    part: 'The drip',
    title: 'Pharmacy and stock',
    shortTitle: 'Pharmacy',
    text: 'Dispense against prescriptions and get an alert before a medicine runs low.',
  },
  {
    icon: ScienceOutlined,
    id: 'lab',
    part: 'The samples',
    title: 'Laboratory',
    text: "Order tests, enter results and have them appear in the patient's record.",
  },
  {
    icon: MonitorHeartOutlined,
    id: 'radiology',
    part: 'The scan',
    title: 'Radiology',
    text: 'Order X-rays, ultrasounds and scans, write the report, and print it for the patient.',
  },
  {
    icon: ReceiptLongOutlined,
    id: 'billing',
    part: 'The bill',
    title: 'Billing',
    text: "Take payments before the visit, add your hospital's taxes, print receipts, and close the till each day.",
  },
]

/** Told while scrolling past the bed: at its side, with its parts spread out, and whole again. The first and last words stand around them. */
export const STORY = {
  side: {
    title: 'Look at one bed.',
    text: 'One person admitted the patient. Others hung the drip, took the samples, read the scan and wrote the bill.',
  },
  apart: {
    title: 'Seven departments each keep a part of it.',
    text: 'In separate books and programs, nobody sees the whole patient.',
  },
  whole: {
    title: 'HMS Evolve keeps it on one record.',
    text: 'What one department writes down is there when the next one needs it.',
  },
}

export const JOURNEY_STEPS = [
  { title: 'Register', text: 'The front desk creates a record, or finds the existing one by phone or ID.' },
  { title: 'Triage', text: 'A nurse records vitals and sets the priority.' },
  { title: 'Consult', text: 'The doctor reads the history, orders tests and prescribes.' },
  { title: 'Admit', text: 'Assign a bed and the ward board updates for every department.' },
  { title: 'Discharge', text: 'Summary, final bill and follow-up appointment, done together.' },
]
