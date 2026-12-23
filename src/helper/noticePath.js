import { admissionPath, appointmentPath, billPath, bloodRequestPath, bloodUnitPath, complaintPath, doctorPath, emergencyPath, equipmentPath, imagingOrderPath, incidentPath, labOrderPath, patientPath, ROUTES, storeRequestPath, surgeryPath, visitPath } from '../constants/routes.js'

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
  EMERGENCY: emergencyPath,
  EQUIPMENT: equipmentPath,
  PATIENT_BLOOD: (id) => patientPath(id, 'blood'),
  BLOOD_REQUEST: bloodRequestPath,
  BLOOD_UNIT: bloodUnitPath,
  INCIDENT: incidentPath,
  INCIDENTS: () => ROUTES.REPORT_INCIDENT,
  COMPLAINT: complaintPath,
  STORE_REQUEST: storeRequestPath,
  CLEANING: () => ROUTES.CLEANING,
  CRITICAL: () => ROUTES.CRITICAL,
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
