export const ROLE_LABELS = {
  SUPER_ADMIN: 'Platform admin',
  ADMIN: 'Hospital admin',
  DOCTOR: 'Doctor',
  NURSE: 'Nurse',
  RECEPTIONIST: 'Receptionist',
  PHARMACIST: 'Pharmacist',
  LAB_TECHNICIAN: 'Lab technician',
  RADIOGRAPHER: 'Radiographer',
  ACCOUNTANT: 'Accountant',
  STAFF: 'Staff',
}

export const PLATFORM_ROLES = ['SUPER_ADMIN']

/** Every role that belongs to a hospital. */
export const HOSPITAL_ROLES = Object.keys(ROLE_LABELS).filter((role) => !PLATFORM_ROLES.includes(role))
