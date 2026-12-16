import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import PatientPhoto from '../../components/common/PatientPhoto.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import RecordAlerts from '../../components/record/RecordAlerts.jsx'
import Checklist from '../../components/theatre/Checklist.jsx'
import CountsPanel from '../../components/theatre/CountsPanel.jsx'
import ReadingsPanel from '../../components/theatre/ReadingsPanel.jsx'
import SurgeryNotes from '../../components/theatre/SurgeryNotes.jsx'
import SurgerySheet from '../../components/theatre/SurgerySheet.jsx'
import TakenAndLeft from '../../components/theatre/TakenAndLeft.jsx'
import TeamPanel from '../../components/theatre/TeamPanel.jsx'
import { describeBed } from '../../constants/admission.js'
import { admissionPath } from '../../constants/routes.js'
import { CANCEL_SURGERY_FIELDS, LEAVE_RECOVERY_FIELDS, planFields, planPayload, SURGERY_STATUS } from '../../constants/theatre.js'
import { patientFacts } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useLabTests } from '../../hooks/useLab.js'
import {
  useAddCount,
  useAddImplant,
  useAddMember,
  useAddReading,
  useAddSample,
  useCancelReading,
  useCancelSurgery,
  useChangePlan,
  useCheckSurgery,
  usePlanningOptions,
  useRemoveImplant,
  useRemoveMember,
  useRemoveSample,
  useReturnToWard,
  useSendSamples,
  useSurgery,
  useTheatreStaff,
  useWriteSurgeryNote,
} from '../../hooks/useTheatre.js'
import { formatDay, formatMoment, formatTime, toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const MINUTE = 60 * 1000

/** One operation: the plan, the safety checklist that moves it on, and the doctors' notes. */
function SurgeryPage() {
  const { surgeryId } = useParams()
  const { user, can } = useAuth()
  const { data: surgery, isPending, error } = useSurgery(surgeryId)
  const canPlan = can('surgery:plan') && surgery?.status === 'PLANNED'
  const options = usePlanningOptions(canPlan)
  const check = useCheckSurgery()
  const goBack = useReturnToWard()
  const removeMember = useRemoveMember()
  const canWork = can('surgery:work') && surgery?.status !== 'CANCELLED'
  const { data: staff } = useTheatreStaff(canWork)
  // Samples go to the lab on the account of a stay that is still open.
  const canSend = canWork && can('lab:order') && Boolean(surgery?.begunAt && surgery.isAdmitted)
  const { data: tests } = useLabTests({ active: true, pageSize: 100 }, { enabled: canSend })
  const dialogs = useFormDialog({
    plan: useChangePlan(),
    cancel: useCancelSurgery(),
    note: useWriteSurgeryNote(),
    member: useAddMember(),
    count: useAddCount(),
    reading: useAddReading(),
    cancelReading: useCancelReading(),
    implant: useAddImplant(),
    removeImplant: useRemoveImplant(),
    sample: useAddSample(),
    removeSample: useRemoveSample(),
    send: useSendSamples(),
    leave: useReturnToWard(),
  })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, status, patient, allergies, allergiesChecked, begunAt } = surgery
  const canCancel = can('surgery:plan') && (status === 'PLANNED' || (status === 'IN_THEATRE' && !begunAt))

  const changePlan = () => {
    const minutes = Math.round((new Date(surgery.endsAt) - new Date(surgery.startsAt)) / MINUTE)
    dialogs.open('plan', {
      title: 'Change the plan',
      fields: planFields(options.data),
      initialValues: {
        ...surgery,
        minutes,
        startsAt: toLocalInput(surgery.startsAt),
        roomId: surgery.room.id,
        serviceId: surgery.service?.id,
        surgeonId: surgery.surgeon.id,
        anaesthetistId: surgery.anaesthetist?.id,
      },
      toPayload: (values) => ({ ...planPayload(values), startsAt: toMoment(values.startsAt), id }),
      submitLabel: 'Save plan',
    })
  }

  // With a low recovery score the server asks why, and that is written down.
  const leaveRecovery = () =>
    goBack.mutate(
      { id },
      {
        onError: (refusal) => {
          if (refusal.code !== 'LOW_SCORE') return
          goBack.reset()
          dialogs.open('leave', { title: 'Leave recovery with a low score?', text: refusal.message, fields: LEAVE_RECOVERY_FIELDS, toPayload: (values) => ({ id, ...values }), submitLabel: 'Back on the ward' })
        },
      },
    )

  const times = [
    ['Came into the room', surgery.inRoomAt],
    ['Operation began', begunAt],
    ['Left the room', surgery.outOfRoomAt],
    ['Back on the ward', surgery.backOnWardAt],
  ].filter(([, at]) => at)

  // Cancelled before anything began: there is only the plan to show.
  const hasWork = status !== 'CANCELLED' || surgery.checks.length > 0
  const plan = (
    <Panel title="Plan" action={canPlan && options.data && <Button size="small" variant="outlined" onClick={changePlan}>Change</Button>}>
      <Box component="dl" sx={{ m: 0, display: 'grid', gap: 1.25 }}>
        {[
          ['When', `${formatDay(surgery.startsAt)}, ${formatTime(surgery.startsAt)} to ${formatTime(surgery.endsAt)}`],
          ['Room', surgery.room.name],
          ['Surgeon', surgery.surgeon.name],
          ['Anaesthetist', surgery.anaesthetist?.name],
          ['Charge', surgery.service?.name],
          ['Note', surgery.note],
          ['Planned by', surgery.createdBy],
        ]
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <Typography component="dt" variant="body2" color="textSecondary">{label}</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{value}</Typography>
            </div>
          ))}
      </Box>
      {canCancel && (
        <Button
          color="error"
          sx={{ mt: 2, ml: -1 }}
          onClick={() =>
            dialogs.open('cancel', {
              title: 'Cancel this operation?',
              text: status === 'IN_THEATRE' ? 'The patient is in the room, but the operation has not begun.' : 'The room and the surgeon are free again.',
              fields: CANCEL_SURGERY_FIELDS,
              toPayload: (values) => ({ id, ...values }),
              submitLabel: 'Cancel operation',
            })
          }
        >
          Cancel operation
        </Button>
      )}
    </Panel>
  )

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          photo={<PatientPhoto patient={patient} size={72} />}
          name={surgery.operation}
          status={
            <>
              <StatusChip status={status} meta={SURGERY_STATUS} />
              {surgery.isEmergency && <StatusChip status="EMERGENCY" meta={{ EMERGENCY: { label: 'Emergency', color: 'error' } }} />}
            </>
          }
          facts={[
            ['Patient', <Link key="patient" component={RouterLink} to={admissionPath(surgery.admissionId)}>{patient.name}</Link>],
            ...patientFacts(patient),
            ['Bed', surgery.bed && describeBed(surgery.bed)],
            ['Side or part', surgery.site],
            ['Operation no.', surgery.surgeryNo],
          ]}
          action={surgery.notes.length > 0 && can('consultation:write') && <Button variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print notes</Button>}
        />
        <RecordAlerts patient={patient} alerts={surgery.alerts} />
        {allergies.length > 0 && <Alert severity="error" sx={{ mb: 2.5 }}>Allergic to {allergies.map((allergy) => [allergy.substance, allergy.reaction && `(${allergy.reaction})`].filter(Boolean).join(' ')).join(', ')}</Alert>}
        {allergies.length === 0 && !allergiesChecked && status === 'PLANNED' && <Alert severity="warning" sx={{ mb: 2.5 }}>Nobody has asked this patient about allergies yet.</Alert>}
        {status === 'CANCELLED' && <Alert severity="info" sx={{ mb: 2.5 }}>Cancelled{surgery.cancelledBy && ` by ${surgery.cancelledBy}`}, {formatMoment(surgery.cancelledAt)}: {surgery.cancelReason}</Alert>}
        {removeMember.isError && <Alert severity="error" sx={{ mb: 2.5 }} onClose={removeMember.reset}>{removeMember.error.message}</Alert>}
        {status === 'RECOVERY' && can('surgery:work') && (
          <Alert
            severity="info"
            sx={{ mb: 2.5 }}
            action={<Button color="inherit" size="small" loading={goBack.isPending} onClick={leaveRecovery}>Back on the ward</Button>}
          >
            {goBack.isError ? goBack.error.message : 'The patient is in recovery.'}
          </Alert>
        )}
        <Columns
          side={
            hasWork && <>
              {plan}
              {times.length > 0 && (
                <Panel title="On the day">
                  {times.map(([label, at]) => (
                    <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.5 }}>
                      <Typography color="textSecondary">{label}</Typography>
                      <Typography sx={{ fontWeight: 600 }}>{formatMoment(at)}</Typography>
                    </Box>
                  ))}
                  {surgery.recoveryNote && <Typography variant="body2" sx={{ mt: 0.5 }}>Left recovery with a low score: {surgery.recoveryNote}</Typography>}
                </Panel>
              )}
              <TeamPanel surgery={surgery} people={canWork ? staff : undefined} dialogs={dialogs} remove={removeMember} />
              <TakenAndLeft surgery={surgery} canWork={canWork} tests={canSend ? tests?.rows : undefined} dialogs={dialogs} />
            </>
          }
        >
          {!hasWork && plan}
          <Checklist surgery={surgery} canWork={canWork} change={check} />
          {hasWork && <CountsPanel surgery={surgery} colleagues={canWork ? staff?.filter((person) => person.id !== user.id && person.role !== 'STAFF') : undefined} dialogs={dialogs} />}
          <ReadingsPanel surgery={surgery} canWork={canWork} dialogs={dialogs} />
          <SurgeryNotes surgery={surgery} canWrite={can('consultation:write')} dialogs={dialogs} />
        </Columns>
      </Box>
      <SurgerySheet surgery={surgery} />
      <FormDialogs {...dialogs} />
    </>
  )
}

export default SurgeryPage
