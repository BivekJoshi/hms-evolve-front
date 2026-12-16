import { useParams, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import LeavingPanel from '../../components/admission/LeavingPanel.jsx'
import StayAccount from '../../components/admission/StayAccount.jsx'
import StayBed from '../../components/admission/StayBed.jsx'
import StayCare from '../../components/admission/StayCare.jsx'
import StayCharges from '../../components/admission/StayCharges.jsx'
import StayMedicines from '../../components/admission/StayMedicines.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import PatientPhoto from '../../components/common/PatientPhoto.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import RecordAlerts from '../../components/record/RecordAlerts.jsx'
import AllergyAlert from '../../components/visit/AllergyAlert.jsx'
import WardChart from '../../components/ward/WardChart.jsx'
import { ADMISSION_STATUS, describeBed, LEAVING_AS, statusOf, STAY_OUTCOMES } from '../../constants/admission.js'
import { patientFacts } from '../../helper/patient.js'
import { useAdmission } from '../../hooks/useAdmissions.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatDay } from '../../utils/hospitalTime.js'

/** One hospital stay. The desk sees the bed and the account, the ward the medical side, the pharmacist the medicines. */
function AdmissionPage() {
  const { admissionId } = useParams()
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: admission, isPending, error } = useAdmission(admissionId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient, doctor, bed, admissionNo, admittedAt, dischargedAt, status, account } = admission
  const isOnWard = can('vitals:record') && Boolean(admittedAt)
  const view = isOnWard && searchParams.get('view') === 'chart' ? 'chart' : 'care'
  // The ward's column has its own place for it (StayCare).
  const leaving = admission.leaving && (admission.readyAt || dischargedAt) && <LeavingPanel admission={admission} />
  const isAccountOpen = !admission.paidBill && (status === 'ADMITTED' || status === 'DISCHARGED')

  return (
    <Box>
      <RecordHeader
        photo={<PatientPhoto patient={patient} size={72} />}
        name={patient.name}
        status={<StatusChip status={statusOf(admission)} meta={ADMISSION_STATUS} />}
        facts={[
          ...patientFacts(patient),
          ['Bed', bed && status === 'ADMITTED' && describeBed(bed)],
          ['Doctor', doctor.name],
          ['Admission no.', admissionNo],
          ['Admitted', admittedAt && formatDay(admittedAt)],
          ['Nurse', admission.nurse?.name],
          ['Goes home', status === 'ADMITTED' && admission.homeOn && formatDay(admission.homeOn)],
          ['Discharged', dischargedAt && formatDay(dischargedAt)],
          [status === 'DISCHARGED' ? 'How it ended' : 'How they leave', admission.outcome && [(status === 'DISCHARGED' ? STAY_OUTCOMES : { ...LEAVING_AS, DIED: STAY_OUTCOMES.DIED })[admission.outcome], admission.outcomeNote].filter(Boolean).join(': ')],
        ]}
      />

      {admission.care?.alerts && (
        <Box sx={{ '@media print': { display: 'none' } }}>
          <RecordAlerts patient={patient} alerts={admission.care.alerts} />
        </Box>
      )}
      {isOnWard && (
        <Tabs value={view} onChange={(event, next) => setSearchParams(next === 'chart' ? { view: next } : {}, { replace: true })} sx={{ mt: -0.5, mb: 2.5, '@media print': { display: 'none' } }}>
          <Tab value="care" label="Care and orders" />
          <Tab value="chart" label="Ward chart" />
        </Tabs>
      )}
      {can('vitals:record') && view === 'care' && <StayCare admission={admission} />}
      {view === 'chart' && (
        <>
          <Box sx={{ mb: 2.5, '&:empty': { display: 'none' } }}>
            <AllergyAlert allergies={admission.care.allergies} checked={admission.care.allergiesChecked} />
          </Box>
          <WardChart admissionId={admission.id} patient={patient} />
        </>
      )}
      {can('pharmacy:dispense') && (
        <Columns side={leaving} sideWidth="minmax(0, 1fr)" sideFirst>
          <StayMedicines admission={admission} />
        </Columns>
      )}
      {account && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            <StayBed admission={admission} />
            {admittedAt && <StayCharges admission={admission} canChange={isAccountOpen && can('admission:charge')} />}
          </Box>
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            {leaving}
            {admittedAt && <StayAccount admission={admission} />}
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default AdmissionPage
