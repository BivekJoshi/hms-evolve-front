import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { COMPONENTS } from '../../constants/blood.js'
import { LICENCE_KINDS } from '../../constants/licence.js'
import { ROUTES, staffMemberPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBloodStock } from '../../hooks/useBlood.js'
import { useOwing } from '../../hooks/useEmergency.js'
import { useEquipmentList } from '../../hooks/useEquipment.js'
import { useRunningOut } from '../../hooks/useHr.js'
import { useComplaints, useIncidents } from '../../hooks/useIncidents.js'
import { useHospitalLicences } from '../../hooks/useLicences.js'
import { useReviews, useWriteOffs } from '../../hooks/usePharmacy.js'
import { useWarnings } from '../../hooks/useReport.js'
import { usePatientBoard } from '../../hooks/useWardChart.js'
import { tokens } from '../../theme/tokens.js'
import { formatMinutes } from '../../utils/format.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

/** Of the papers that run out; the rest are on their own pages. */
const SHOWN = 5
const STATES = { LATE: { label: 'Ran out', color: 'error' }, SOON: { label: 'Runs out soon', color: 'warning' }, WAITING: { label: 'Waiting', color: 'info' }, BROKEN: { label: 'Broken', color: 'error' }, DUE: { label: 'Due', color: 'warning' }, PASSED: { label: 'Over the limit', color: 'warning' }, LATE_DOSE: { label: 'Late', color: 'error' }, LOW: { label: 'Running low', color: 'warning' }, EXPIRED: { label: 'Expired', color: 'error' }, EXPIRING: { label: 'Expires soon', color: 'warning' } }

const countOf = (count, one, many) => (count === 1 ? one : `${count} ${many}`)

/** A limit the admin set on the Reports page, and where to go when it is passed. */
const PASSED = {
  WAIT_MINUTES: ({ above, value, count }) => ({ to: ROUTES.APPOINTMENTS, title: countOf(count, 'One patient is waiting long', 'patients are waiting long'), text: `${count === 1 ? 'For' : 'Up to'} ${formatMinutes(value)}, the limit is ${formatMinutes(above)}` }),
  WAITING_COUNT: ({ above, value }) => ({ to: ROUTES.APPOINTMENTS, title: `${value} patients not called yet`, text: `The limit is ${above}` }),
  BEDS_PERCENT: ({ above, value }) => ({ to: ROUTES.BEDS, title: `${value}% of beds taken`, text: `The limit is ${above}%` }),
  LAB_MINUTES: ({ above, value, count }) => ({ to: ROUTES.LAB, title: countOf(count, 'One lab result is late', 'lab results are late'), text: `${count === 1 ? 'For' : 'Up to'} ${formatMinutes(value)} since the sample, the limit is ${formatMinutes(above)}` }),
}

/** What the laboratory has to do about its blood, apart from the requests. */
function readBlood({ components, expired, returned }) {
  const groups = components.flatMap(({ component, groups: ofIt }) => ofIt.map((one) => ({ ...one, name: `${one.group} ${COMPONENTS[component].toLowerCase()}` })))
  const low = groups.filter((one) => one.isLow).map((one) => one.name)
  const soon = groups.reduce((sum, one) => sum + one.soon, 0)
  return [
    low.length > 0 && { key: 'blood-low', to: `${ROUTES.BLOOD}?view=stock`, title: 'Blood', text: [...low.slice(0, 3), low.length > 3 && `${low.length - 3} more`].filter(Boolean).join(', '), state: 'LOW' },
    expired > 0 && { key: 'blood-expired', to: `${ROUTES.BLOOD}?view=units&list=EXPIRED`, title: countOf(expired, 'One unit of blood', 'units of blood'), text: 'To throw away', state: 'EXPIRED' },
    soon > 0 && { key: 'blood-soon', to: `${ROUTES.BLOOD}?view=stock`, title: countOf(soon, 'One unit of blood', 'units of blood'), text: 'Use these first', state: 'EXPIRING' },
    returned > 0 && { key: 'blood-back', to: `${ROUTES.BLOOD}?view=units&list=RETURNED`, title: countOf(returned, 'One unit of blood came back', 'units of blood came back'), text: 'Can it be used again?', state: 'WAITING' },
  ]
}

/** What somebody has to see to before it turns into a problem. Nothing is shown when there is nothing. */
function NeedsAttention() {
  const { can } = useAuth()
  const today = hospitalDay()
  const licences = useHospitalLicences({ enabled: can('licence:manage') })
  const papers = useRunningOut({ enabled: can('hr:manage') })
  const writeOffs = useWriteOffs({ list: 'WAITING', page: 1 }, { enabled: can('medicine:manage') })
  const reviews = useReviews({ list: 'OPEN', page: 1 }, { enabled: can('safety:review') })
  // Giving medicines is the nurses' work: a doctor has no late doses.
  const board = usePatientBoard({ enabled: can('vitals:record') && !can('consultation:write') })
  const lateDoses = (board.data ?? []).flatMap((ward) => ward.patients.flatMap((patient) => patient.lateDoses))
  const critical = lateDoses.filter((dose) => dose.isTimeCritical).length
  const warnings = useWarnings({ enabled: can('dashboard:view') })
  const equipment = useEquipmentList({ list: 'DUE', page: 1 }, { enabled: can('equipment:manage') })
  const blood = useBloodStock({ enabled: can('blood:work') })
  const incidents = useIncidents({ list: 'NEW', page: 1 }, { enabled: can('incident:manage') })
  const complaints = useComplaints({ list: 'OPEN', page: 1 }, { enabled: can('complaint:answer') })
  const owing = useOwing({ page: 1 }, { enabled: can('emergency:view') && can('bill:create') })
  const { DUE: due = 0, BROKEN: broken = 0 } = equipment.data?.counts ?? {}
  const { WAITING: toApprove = 0, TO_DISPOSE: toDispose = 0 } = writeOffs.data?.counts ?? {}
  const toReview = reviews.data?.total ?? 0
  const reported = incidents.data?.counts.NEW ?? 0
  const unanswered = complaints.data?.counts.OPEN ?? 0
  const unpaid = owing.data?.total ?? 0

  const papersRunningOut = [
    ...(licences.data?.current ?? [])
      .filter((licence) => licence.state !== 'VALID')
      .map(({ id, kind, expiresOn }) => ({ key: `licence-${id}`, to: ROUTES.LICENCES, title: `${LICENCE_KINDS[kind]} licence`, what: 'Valid', until: expiresOn })),
    ...(papers.data ?? []).map(({ id, name, what, until, paperId }) => ({ key: `paper-${id}-${paperId ?? 'job'}`, to: staffMemberPath(id), title: name, what: `${what},`, until })),
  ].sort((a, b) => a.until.localeCompare(b.until))
  const left = papersRunningOut.length - SHOWN

  const items = [
    lateDoses.length > 0 && { key: 'doses', to: `${ROUTES.WARD_BOARD}?tab=DOSES`, title: countOf(lateDoses.length, 'One dose is late', 'doses are late'), text: critical > 0 ? `${critical} time-critical` : 'On the wards', state: 'LATE_DOSE' },
    ...(warnings.data ?? []).map((warning) => ({ key: warning.kind, ...PASSED[warning.kind](warning), state: 'PASSED' })),
    ...(blood.data ? readBlood(blood.data) : []),
    unpaid > 0 && { key: 'owing', to: `${ROUTES.EMERGENCY}?list=owing`, title: countOf(unpaid, 'One emergency patient', 'emergency patients'), text: 'Not paid yet', state: 'WAITING' },
    reported > 0 && { key: 'incidents', to: ROUTES.INCIDENTS, title: countOf(reported, 'One reported incident', 'reported incidents'), text: 'Not looked into yet', state: 'WAITING' },
    unanswered > 0 && { key: 'complaints', to: ROUTES.COMPLAINTS, title: countOf(unanswered, 'One complaint', 'complaints'), text: 'To answer', state: 'WAITING' },
    ...papersRunningOut.slice(0, SHOWN).map(({ key, to, title, what, until }) => ({ key, to, title, text: `${what} until ${formatDay(until)}`, state: until < today ? 'LATE' : 'SOON' })),
    left > 0 && { key: 'more', to: ROUTES.STAFF, title: countOf(left, 'One more paper', 'more papers'), text: 'On the Licences and Staff pages', state: 'SOON' },
    broken > 0 && { key: 'broken', to: `${ROUTES.EQUIPMENT}?list=BROKEN`, title: countOf(broken, 'One machine', 'machines'), text: 'Broken, to be repaired', state: 'BROKEN' },
    due > 0 && { key: 'due', to: `${ROUTES.EQUIPMENT}?list=DUE`, title: countOf(due, 'One machine', 'machines'), text: 'Service or calibration due', state: 'DUE' },
    toApprove > 0 && { key: 'approve', to: ROUTES.WRITE_OFFS, title: countOf(toApprove, 'One write-off', 'write-offs'), text: 'To approve or put back', state: 'WAITING' },
    toDispose > 0 && { key: 'dispose', to: ROUTES.WRITE_OFFS, title: countOf(toDispose, 'One medicine written off', 'medicines written off'), text: 'To destroy or send back', state: 'WAITING' },
    toReview > 0 && { key: 'review', to: ROUTES.REVIEWS, title: countOf(toReview, 'One medicine warning', 'medicine warnings'), text: 'Passed over, to look at again', state: 'WAITING' },
  ].filter(Boolean)
  if (items.length === 0) return null

  return (
    <Panel title="Needs attention">
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {items.map(({ key, to, title, text, state }) => (
          <Box key={key} component="li" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, py: 1, borderTop: `1px solid ${tokens.lineSoft}` }}>
            <Box sx={{ minWidth: 0 }}>
              <Link component={RouterLink} to={to} color="textPrimary" underline="hover" sx={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>{title}</Link>
              <Typography color="textSecondary" sx={{ fontSize: '0.8125rem', lineHeight: 1.45 }}>{text}</Typography>
            </Box>
            <Box sx={{ flexShrink: 0 }}><StatusChip status={state} meta={STATES} /></Box>
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

export default NeedsAttention
