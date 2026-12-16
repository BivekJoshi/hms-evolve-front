import { admissionPath, equipmentPath, imagingOrderPath, labOrderPath, patientPath, ROUTES, surgeryPath, visitPath } from '../constants/routes.js'

/** The address of each page a notice can lead to (config/notices.js in the backend). */
const PATHS = {
  VISIT: visitPath,
  STAY: admissionPath,
  LAB_ORDER: labOrderPath,
  IMAGING_ORDER: imagingOrderPath,
  PATIENT: patientPath,
  SURGERY: surgeryPath,
  EQUIPMENT: equipmentPath,
  REFERRALS: () => ROUTES.REFERRALS,
  ADMISSIONS: () => ROUTES.ADMISSIONS,
  WARD_BOARD: () => ROUTES.WARD_BOARD,
  TASKS: () => ROUTES.TASKS,
  MY_WORK: () => ROUTES.MY_WORK,
  LEAVE: () => ROUTES.LEAVE,
}

export const noticePath = ({ page, targetId }) => PATHS[page]?.(targetId) ?? ROUTES.DASHBOARD
