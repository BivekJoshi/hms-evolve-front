import { admissionPath, appointmentPath, billPath, doctorPath, equipmentPath, imagingOrderPath, labOrderPath, patientPath, ROUTES, surgeryPath, visitPath } from '../constants/routes.js'

/** The address of each page a notice can lead to (config/notices.js in the backend). */
const PATHS = {
  APPOINTMENT: appointmentPath,
  BILL: billPath,
  DOCTOR: doctorPath,
  VISIT: visitPath,
  STAY: admissionPath,
  LAB_ORDER: labOrderPath,
  IMAGING_ORDER: imagingOrderPath,
  PATIENT: (id) => patientPath(id),
  PATIENT_LAB: (id) => patientPath(id, 'lab'),
  PATIENT_IMAGING: (id) => patientPath(id, 'scans'),
  SURGERY: surgeryPath,
  EQUIPMENT: equipmentPath,
  REFERRALS: () => ROUTES.REFERRALS,
  ADMISSIONS: () => ROUTES.ADMISSIONS,
  WARD_BOARD: () => ROUTES.WARD_BOARD,
  TASKS: () => ROUTES.TASKS,
  MY_WORK: () => ROUTES.MY_WORK,
  LEAVE: () => ROUTES.LEAVE,
  WEBSITE: () => ROUTES.WEBSITE,
  WEBSITE_MESSAGES: () => ROUTES.WEBSITE_MESSAGES,
  VERIFICATION: () => ROUTES.KYB,
}

export const noticePath = ({ page, targetId }) => PATHS[page]?.(targetId) ?? ROUTES.DASHBOARD
