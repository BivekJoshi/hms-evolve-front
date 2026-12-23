import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import ClockButtons from '../../components/hr/ClockButtons.jsx'
import LeaveBalances from '../../components/hr/LeaveBalances.jsx'
import NotesPanel from '../../components/hr/NotesPanel.jsx'
import PayslipSheet from '../../components/hr/PayslipSheet.jsx'
import ReportDialog from '../../components/hr/ReportDialog.jsx'
import WorkDaysPanel from '../../components/hr/WorkDaysPanel.jsx'
import MySharePanel from '../../components/share/MySharePanel.jsx'
import { leaveFields, leavePayload, LEAVE_STATUS, sayDays, sayTimes } from '../../constants/hr.js'
import { mySharePath } from '../../constants/routes.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddNote, useAskLeave, useCancelMyLeave, useDeleteNote, useMyClock, useMyWork, useSaveNote } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatMoment, formatPeriod, formatTime, hospitalDay, sayThisMonth } from '../../utils/hospitalTime.js'

const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', py: 1.25, borderTop: `1px solid ${tokens.line}` }

/** What everyone has, whatever their role: saying they are here, their days and reports, shifts, leave, payslips and own notes. */
function MyWorkPage() {
  const { data: work, isPending, error } = useMyWork()
  const cancel = useCancelMyLeave()
  const dialogs = useFormDialog({ leave: useAskLeave(), addNote: useAddNote(), saveNote: useSaveNote(), deleteNote: useDeleteNote() })
  const [printing, setPrinting] = useState(null) // the payslip on paper
  const [writing, setWriting] = useState(null) // the report being written, as { day, report }
  const { data: clock } = useMyClock({ live: true })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { month, shifts, balances, leave, payslips, notes } = work
  const now = clock ?? work.clock
  const { hereSince, breakSince } = now
  const types = balances.filter((balance) => balance.isActive)
  const firstTypeId = types[0]?.leaveTypeId
  const thisMonth = sayThisMonth(hospitalDay())

  let title = 'Are you at work?'
  if (breakSince) title = 'You are on a break'
  else if (hereSince) title = 'You are here'

  const askLeave = () => {
    const requestKey = newRequestKey()
    dialogs.open('leave', {
      title: 'Ask for leave',
      fields: leaveFields(types),
      initialValues: { isHalfDay: 'false', leaveTypeId: firstTypeId },
      toPayload: (values) => ({ ...leavePayload(values), requestKey }),
      submitLabel: 'Ask for leave',
    })
  }

  const print = (slip) => {
    flushSync(() => setPrinting(slip))
    window.print()
  }

  return (
    <>
      <Box sx={{ '@media print': { display: printing ? 'none' : 'block' } }}>
        <PageHeader title="My work" />
        <Columns
          sideWidth="minmax(0, 1fr)"
          side={
            <>
              <Panel title="Leave" action={types.length > 0 && <Button size="small" variant="outlined" onClick={askLeave}>Ask for leave</Button>}>
                <LeaveBalances balances={balances} />
                {cancel.isError && <Alert severity="error" sx={{ my: 1 }}>{cancel.error.message}</Alert>}
                {leave.map((item) => (
                  <Box key={item.id} sx={row}>
                    <Box>
                      <Typography sx={{ fontWeight: 600 }}>{item.fromDay === item.toDay ? formatDay(item.fromDay) : formatPeriod(item.fromDay, item.toDay)}</Typography>
                      <Typography variant="body2" color="textSecondary">{[item.leaveType.name, sayDays(item.days)].join(' · ')}</Typography>
                      {item.decisionNote && <Typography variant="body2">{item.decidedBy}: {item.decisionNote}</Typography>}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {(item.status === 'ASKED' || (item.status === 'APPROVED' && item.fromDay > hospitalDay())) && (
                        <Button size="small" color="error" loading={cancel.isPending && cancel.variables?.id === item.id} onClick={() => cancel.mutate({ id: item.id })}>Take back</Button>
                      )}
                      <StatusChip status={item.status} meta={LEAVE_STATUS} />
                    </Box>
                  </Box>
                ))}
              </Panel>
              <MySharePanel />
              <Panel title="Payslips">
                {payslips.length === 0 && <Typography color="textSecondary">None yet.</Typography>}
                {payslips.map((slip) => (
                  <Box key={slip.id} sx={row}>
                    <Box>
                      <Typography sx={{ fontWeight: 600 }}>{formatPeriod(slip.fromDay, slip.toDay)}</Typography>
                      <Typography variant="body2" color="textSecondary">{slip.payment ? `Paid on ${formatDay(slip.payment.paidOn)}` : 'Not paid yet'}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontWeight: 700 }}>{formatMoney(slip.net)}</Typography>
                      {slip.lines.some((line) => line.isShare) && <Button size="small" component={RouterLink} to={mySharePath({ payrollId: slip.runId })}>Share</Button>}
                      <Button size="small" startIcon={<PrintOutlined />} onClick={() => print(slip)}>Print</Button>
                    </Box>
                  </Box>
                ))}
              </Panel>
              <WorkDaysPanel title="My work days" note="Your admin reads what you write here" onWrite={(day, report) => setWriting({ day, report })} />
            </>
          }
        >
          <Panel title={title}>
            <Box sx={{ mb: 2 }}>
              {!hereSince && <Typography>Press the button when you arrive, and again when you leave. Until you are here, you can look at everything but not change it.</Typography>}
              {hereSince && <Typography>At work since {formatMoment(hereSince)}.{breakSince && ` On a break since ${formatMoment(breakSince)}: until it ends, you can look at everything but not change it.`}</Typography>}
              {(hereSince || now.workedMinutes > 0) && <Typography sx={{ fontWeight: 600 }}>Worked {sayTimes(now)}</Typography>}
              {month.daysWorked > 0 && <Typography color="textSecondary">{thisMonth[0].toUpperCase() + thisMonth.slice(1)}: {sayDays(month.daysWorked)}, {month.hoursWorked} hours without breaks.</Typography>}
            </Box>
            {month.openEntries > (hereSince ? 1 : 0) && (
              <Alert severity="warning" sx={{ mb: 2 }}>Once {thisMonth} you did not press the button when you left. Those hours are not counted. Ask an admin to correct it.</Alert>
            )}
            <ClockButtons clock={now} />
          </Panel>
          <Panel title="My shifts" note="The next two weeks">
            {shifts.length === 0 && <Typography color="textSecondary">Nothing planned.</Typography>}
            {shifts.map((shift) => (
              <Box key={shift.id} sx={row}>
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>{formatDay(shift.startsAt)}</Typography>
                  {(shift.ward || shift.note) && <Typography variant="body2" color="textSecondary">{[shift.ward?.name, shift.note].filter(Boolean).join(' · ')}</Typography>}
                </Box>
                <Typography sx={{ fontWeight: 600 }}>{formatTime(shift.startsAt)} – {formatTime(shift.endsAt)}</Typography>
              </Box>
            ))}
          </Panel>
          <NotesPanel notes={notes} open={dialogs.open} />
        </Columns>
      </Box>
      {printing && <PayslipSheet slip={printing} hospital={printing.hospital} fromDay={printing.fromDay} toDay={printing.toDay} />}
      {writing && (
        <ReportDialog
          {...writing}
          onClose={() => setWriting(null)}
          onSaved={({ message }) => {
            setWriting(null)
            dialogs.setNotice(message)
          }}
        />
      )}
      <FormDialogs {...dialogs} />
    </>
  )
}

export default MyWorkPage
