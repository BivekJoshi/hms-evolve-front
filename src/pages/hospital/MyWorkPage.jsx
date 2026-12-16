import { useState } from 'react'
import { flushSync } from 'react-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import LoginOutlined from '@mui/icons-material/LoginOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import LeaveBalances from '../../components/hr/LeaveBalances.jsx'
import NotesPanel from '../../components/hr/NotesPanel.jsx'
import PayslipSheet from '../../components/hr/PayslipSheet.jsx'
import { leaveFields, leavePayload, LEAVE_STATUS, sayDays } from '../../constants/hr.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useAddNote, useAskLeave, useCancelMyLeave, useDeleteNote, useMyWork, usePressClock, useSaveNote } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatMoment, formatPeriod, formatTime, hospitalDay } from '../../utils/hospitalTime.js'

const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', py: 1.25, borderTop: `1px solid ${tokens.line}` }

/** What everyone has, whatever their role: saying they are here, their shifts, leave, payslips and own notes. */
function MyWorkPage() {
  const { data: work, isPending, error } = useMyWork()
  const clock = usePressClock()
  const cancel = useCancelMyLeave()
  const dialogs = useFormDialog({ leave: useAskLeave(), addNote: useAddNote(), saveNote: useSaveNote(), deleteNote: useDeleteNote() })
  const [printing, setPrinting] = useState(null) // the payslip on paper

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { hereSince, month, shifts, balances, leave, payslips, notes } = work
  const isHere = Boolean(hereSince)
  const types = balances.filter((balance) => balance.isActive)
  const firstTypeId = types[0]?.leaveTypeId

  const askLeave = () => {
    const requestKey = crypto.randomUUID()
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
                      <Button size="small" startIcon={<PrintOutlined />} onClick={() => print(slip)}>Print</Button>
                    </Box>
                  </Box>
                ))}
              </Panel>
            </>
          }
        >
          <Panel title={isHere ? 'You are here' : 'Are you at work?'}>
            <Typography sx={{ mb: 2 }}>
              {isHere ? `Since ${formatMoment(hereSince)}.` : 'Press the button when you arrive, and again when you leave.'}{' '}
              {month.daysWorked > 0 && `This month: ${sayDays(month.daysWorked)}, ${month.hoursWorked} hours.`}
            </Typography>
            {month.openEntries > (isHere ? 1 : 0) && (
              <Alert severity="warning" sx={{ mb: 2 }}>Once this month you did not press the button when you left. Those hours are not counted. Ask an admin to correct it.</Alert>
            )}
            {clock.isError && <Alert severity="error" sx={{ mb: 2 }}>{clock.error.message}</Alert>}
            <Button variant={isHere ? 'outlined' : 'contained'} size="large" startIcon={isHere ? <LogoutOutlined /> : <LoginOutlined />} loading={clock.isPending} onClick={() => clock.mutate({ isHere: !isHere })}>
              {isHere ? 'I’m leaving' : 'I’m here'}
            </Button>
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
      <FormDialogs {...dialogs} />
    </>
  )
}

export default MyWorkPage
