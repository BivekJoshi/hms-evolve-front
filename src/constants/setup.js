import { ROUTES } from './routes.js'

/** What a new hospital puts in before its first patients, by the keys of the backend's getHospitalOverview (hospital.service.js). */
export const FIRST_STEPS = {
  DEPARTMENTS: { label: 'Departments', text: 'Medicine, surgery, children: where your doctors work.', to: ROUTES.DEPARTMENTS },
  STAFF: { label: 'Accounts for your staff', text: 'Doctors, nurses, the front desk. Each signs in with their own.', to: ROUTES.STAFF },
  DOCTORS: { label: 'Your doctors’ hours and fees', text: 'Without hours nobody can be booked with them.', to: ROUTES.DOCTORS },
  PRICES: { label: 'Prices and tax', text: 'What your services cost, for the bills.', to: ROUTES.BILLING_SETUP },
  WARDS: { label: 'Wards and beds', text: 'If patients stay overnight.', to: ROUTES.BEDS },
  LAB: { label: 'Lab tests', text: 'If you have a laboratory.', to: ROUTES.LAB_TESTS },
  IMAGING: { label: 'X-rays and scans', text: 'If you take pictures.', to: ROUTES.IMAGING_STUDIES },
  MEDICINES: { label: 'Medicines', text: 'If you have a pharmacy.', to: ROUTES.MEDICINES },
  LOGO: { label: 'Logo', text: 'For your bills, reports and web page.', to: ROUTES.LETTERHEAD },
  WEBSITE: { label: 'Your web page', text: 'Ready-made. See what it says, and make it your own.', to: ROUTES.WEBSITE },
}
