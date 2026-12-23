import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import LeaveBalances from '../../components/hr/LeaveBalances.jsx'
import SalaryDialog from '../../components/hr/SalaryDialog.jsx'
import ShareTermsPanel from '../../components/hr/ShareTermsPanel.jsx'
import SignInPanel from '../../components/hr/SignInPanel.jsx'
import StaffPapersPanel from '../../components/hr/StaffPapersPanel.jsx'
import WorkDaysPanel from '../../components/hr/WorkDaysPanel.jsx'
import { STAFF_STATUS } from '../../constants/booking.js'
import { ALLOWANCE_FIELDS, EMPLOYMENT_KINDS, jobFields, PAY_LINE_KINDS, PER_BASIS } from '../../constants/hr.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { doctorPath } from '../../constants/routes.js'
import { canHaveShare } from '../../constants/share.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddSalary, useAddStaffPaper, usePerson, useRemoveStaffPaper, useSaveAllowance, useSaveJob, useSetShareTerms } from '../../hooks/useHr.js'
import { useDepartments, useDropStaffTwoStep, useSignStaffOut } from '../../hooks/useStaff.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

/** One salary: the basic pay, and what is added and taken off. */
function Salary({ salary, isCurrent }) {
  return (
    <Box sx={{ py: 1.5, borderTop: `1px solid ${tokens.line}`, color: isCurrent ? undefined : 'text.secondary' }}>
      <Typography sx={{ fontWeight: 700, fontSize: isCurrent ? '1.25rem' : undefined }}>{formatMoney(salary.amount)} {PER_BASIS[salary.basis]}</Typography>
      {salary.lines.map((line, i) => (
        <Typography key={i} variant="body2">{line.name}: {line.isPercent ? `${line.amount}% of basic pay` : formatMoney(line.amount)}, {PAY_LINE_KINDS[line.kind].toLowerCase()}</Typography>
      ))}
      <Typography variant="body2" color="textSecondary">From {formatDay(salary.effectiveFrom)}. Set by {salary.createdBy}.</Typography>
    </Box>
  )
}

/** Someone's job, papers and pay, for the admin. Their account (name, role, password) is on the staff list. */
function StaffMemberPage() {
  const { staffId } = useParams()
  const { data: person, isPending, error } = usePerson(staffId)
  const { data: departments } = useDepartments()
  const salary = useAddSalary()
  const dialogs = useFormDialog({ job: useSaveJob(), allowance: useSaveAllowance(), shareTerms: useSetShareTerms(), addPaper: useAddStaffPaper(), removePaper: useRemoveStaffPaper(), signOut: useSignStaffOut(), twoStep: useDropStaffTwoStep() })
  const [settingSalary, setSettingSalary] = useState(false)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, employment: job, salaries, shareTerms, leave } = person
  const today = hospitalDay()
  const current = salaries.find((item) => item.effectiveFrom <= today)

  const editJob = () =>
    dialogs.open('job', {
      title: job ? 'Change the job' : 'Write down the job',
      fields: jobFields(departments ?? []),
      initialValues: job ? { ...job, departmentId: job.department?.id } : { kind: 'FULL_TIME' },
      toPayload: ({ departmentId, ...values }) => ({ ...values, id, departmentId: Number(departmentId) || null }),
      submitLabel: 'Save job',
    })

  let noSalary = 'Not set yet. Without a salary there is no payslip.'
  if (!job) noSalary = 'Write down the job first.'
  else if (shareTerms.length > 0) noSalary = 'None. Their payslip has only the share of fees.'

  return (
    <>
      <RecordHeader
        name={person.name}
        status={<StatusChip status={String(person.isActive)} meta={STAFF_STATUS} />}
        facts={[['Role', ROLE_LABELS[person.role]], ['Email', person.email], ['Phone', person.phone], ['Staff number', job?.staffNo], ['Since', job && formatDay(job.joinedOn)], ['Last day', job?.leftOn && formatDay(job.leftOn)]]}
        action={person.role === 'DOCTOR' && person.isActive && <Button variant="outlined" component={RouterLink} to={doctorPath(id)}>Doctor’s profile</Button>}
      />
      {job?.licenceUntil && job.licenceUntil < today && <Alert severity="error" sx={{ mb: 2.5 }}>The licence ran out on {formatDay(job.licenceUntil)}.</Alert>}
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={
          <>
            <Panel
              title="Salary"
              action={
                job && (
                  <Button
                    size="small"
                    variant={salaries.length ? 'outlined' : 'contained'}
                    onClick={() => {
                      salary.reset()
                      setSettingSalary(true)
                    }}
                  >
                    {salaries.length ? 'Change' : 'Set salary'}
                  </Button>
                )
              }
            >
              {salaries.length === 0 && <Typography color="textSecondary">{noSalary}</Typography>}
              {salaries.map((item) => <Salary key={item.id} salary={item} isCurrent={item === current} />)}
            </Panel>
            {(canHaveShare(person.role) || shareTerms.length > 0) && <ShareTermsPanel person={person} open={dialogs.open} />}
            <Panel title="Leave this year">
              <LeaveBalances
                balances={leave}
                onEdit={(balance) =>
                  dialogs.open('allowance', {
                    title: `${balance.name} in ${balance.year}`,
                    text: `For ${person.name} only.`,
                    fields: ALLOWANCE_FIELDS,
                    initialValues: { days: balance.allowed ?? '' },
                    toPayload: ({ days }) => ({ id, leaveTypeId: balance.leaveTypeId, year: balance.year, days: days === '' ? null : Number(days) }),
                    submitLabel: 'Save days',
                  })
                }
              />
            </Panel>
            <WorkDaysPanel key={id} title="Work days" personId={id} />
          </>
        }
      >
        <Panel title="Job" action={<Button size="small" variant={job ? 'outlined' : 'contained'} onClick={editJob}>{job ? 'Change' : 'Write down'}</Button>}>
          {!job && <Typography color="textSecondary">Nothing written down yet. It is needed before a salary can be set.</Typography>}
          {job && (
            <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              {[
                ['Job title', job.jobTitle],
                ['Employed', EMPLOYMENT_KINDS[job.kind]],
                ['Department', job.department?.name],
                ['Licence', [job.licenceNo, job.licenceUntil && `until ${formatDay(job.licenceUntil)}`].filter(Boolean).join(', ')],
                ['PAN', job.panNo],
                ['Bank', [job.bankName, job.bankAccount].filter(Boolean).join(', ')],
                ['Emergency contact', job.emergencyContact],
                ['Note', job.note],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <Typography component="dt" variant="body2" color="textSecondary">{label}</Typography>
                    <Typography component="dd" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography>
                  </div>
                ))}
            </Box>
          )}
        </Panel>
        <StaffPapersPanel person={person} dialogs={dialogs} />
        <SignInPanel person={person} dialogs={dialogs} />
      </Columns>
      {settingSalary && (
        <SalaryDialog
          person={person}
          latest={salaries[0]}
          mutation={salary}
          onClose={() => setSettingSalary(false)}
          onSaved={({ message }) => {
            setSettingSalary(false)
            dialogs.setNotice(message)
          }}
        />
      )}
      <FormDialogs {...dialogs} />
    </>
  )
}

export default StaffMemberPage
