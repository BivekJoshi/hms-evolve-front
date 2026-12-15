import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import StayAccount from '../../components/admission/StayAccount.jsx'
import StayBed from '../../components/admission/StayBed.jsx'
import StayCare from '../../components/admission/StayCare.jsx'
import StayCharges from '../../components/admission/StayCharges.jsx'
import StayMedicines from '../../components/admission/StayMedicines.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import { ADMISSION_STATUS, describeBed, statusOf } from '../../constants/admission.js'
import { GENDER_LABELS } from '../../constants/booking.js'
import { useAdmission } from '../../hooks/useAdmissions.js'
import { useAuth } from '../../hooks/useAuth.js'
import { ageFrom, formatDay } from '../../utils/hospitalTime.js'

/** One hospital stay. The desk sees the bed and the account, the ward the medical side, the pharmacist the medicines. */
function AdmissionPage() {
  const { admissionId } = useParams()
  const { can } = useAuth()
  const { data: admission, isPending, error } = useAdmission(admissionId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, doctor, bed, admissionNo, admittedAt, dischargedAt, status, account } = admission
  const age = ageFrom(patient.dateOfBirth)
  const isAccountOpen = !admission.paidBill && (status === 'ADMITTED' || status === 'DISCHARGED')

  return (
    <Box sx={{ maxWidth: can('vitals:record') ? 'none' : 980, mx: 'auto' }}>
      <Box sx={{ mb: 3, '@media print': { display: 'none' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 0.5 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.2rem', md: '2.75rem' } }}>{patient.name}</Typography>
          <StatusChip status={statusOf(admission)} meta={ADMISSION_STATUS} />
        </Box>
        <Typography color="text.secondary">
          {[age === null ? null : `${age} years`, GENDER_LABELS[patient.gender], `Patient no. ${patient.patientNo}`, admissionNo && `Admission no. ${admissionNo}`].filter(Boolean).join(' · ')}
        </Typography>
        <Typography color="text.secondary">
          {[bed && status === 'ADMITTED' && describeBed(bed), doctor.name, admittedAt && `Admitted ${formatDay(admittedAt)}`, dischargedAt && `Discharged ${formatDay(dischargedAt)}`].filter(Boolean).join(' · ')}
        </Typography>
      </Box>

      {can('vitals:record') && <StayCare admission={admission} />}
      {can('pharmacy:dispense') && (
        <Box sx={{ display: 'grid', gap: 2.5, maxWidth: 760 }}>
          <StayMedicines admission={admission} />
        </Box>
      )}
      {account && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            <StayBed admission={admission} />
            {admittedAt && <StayCharges admission={admission} canChange={isAccountOpen && can('admission:charge')} />}
          </Box>
          <Box sx={{ display: 'grid', gap: 2.5 }}>{admittedAt && <StayAccount admission={admission} />}</Box>
        </Box>
      )}
    </Box>
  )
}

export default AdmissionPage
