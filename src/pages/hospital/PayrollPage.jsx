import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link as RouterLink, useParams, useSearchParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import Figures from '../../components/common/Figures.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import OnPaper from '../../components/common/OnPaper.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import PayslipPanel from '../../components/hr/PayslipPanel.jsx'
import PayslipSheet from '../../components/hr/PayslipSheet.jsx'
import { CANCEL_REASON_FIELDS, PAYROLL_STATUS, PAY_SALARY_FIELDS, sayDays } from '../../constants/hr.js'
import { sharePath, sharesPath, staffMemberPath } from '../../constants/routes.js'
import { downloadCsv } from '../../helper/csv.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCancelPayroll, useCancelSalaryPayment, useFinishPayroll, usePayroll, usePaySalaries, useRefreshPayroll } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney, signedMoney } from '../../utils/format.js'
import { formatPaperPeriod, formatPeriod, hospitalDay } from '../../utils/hospitalTime.js'

/** One payroll: check each payslip, finish it, then write down who was paid. The open payslip lives in the address. */
function PayrollPage() {
  const { payrollId } = useParams()
  const { can } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = usePayroll(payrollId)
  const { data: payroll, isPending, error } = query
  const refresh = useRefreshPayroll()
  const finish = useFinishPayroll()
  const dialogs = useFormDialog({ cancel: useCancelPayroll(), pay: usePaySalaries(), cancelPayment: useCancelSalaryPayment() })
  const [printing, setPrinting] = useState('LIST') // on paper: the list, or some payslips

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, status, totals, payslips, leftOut, shareWaits } = payroll
  const open = payslips.find((slip) => slip.id === Number(searchParams.get('slip'))) ?? payslips[0]
  const unpaid = payslips.filter((slip) => !slip.payment && slip.net > 0)
  const hasShares = payslips.some((slip) => slip.lines.some((line) => line.isShare))
  const failed = [finish, refresh].find((mutation) => mutation.isError)

  const print = (what) => {
    flushSync(() => setPrinting(what))
    window.print()
  }

  const download = () =>
    downloadCsv(`payroll-${payroll.fromDay}-to-${payroll.toDay}.csv`, [
      ['Staff no.', 'Name', 'Job', 'Bank', 'Account number', 'PAN', 'Pay', 'Taken off', 'To be paid', 'Paid on'],
      ...payslips.map(({ person, ...slip }) => [person.staffNo, person.name, slip.jobTitle, person.bankName, person.bankAccount, person.panNo, slip.gross, slip.deductions, slip.net, slip.payment?.paidOn]),
      ['', 'Total', '', '', '', '', totals.gross, totals.deductions, totals.net, ''],
    ])

  const pay = (slips) =>
    dialogs.open('pay', {
      title: slips.length === 1 ? `${slips[0].person.name} was paid` : `${slips.length} people were paid`,
      text: `${formatMoney(slips.reduce((sum, slip) => sum + Math.round(slip.net * 100), 0) / 100)}. This writes the payment down; the money itself you send from your bank.`,
      fields: PAY_SALARY_FIELDS,
      initialValues: { paidOn: hospitalDay(), method: 'BANK_TRANSFER' },
      toPayload: (values) => ({ id, payslipIds: slips.map((slip) => slip.id), ...values }),
      submitLabel: 'Save payment',
    })

  const columns = [
    {
      label: 'Who',
      render: (row) => (
        <>
          <Link component="button" type="button" onClick={() => setSearchParams({ slip: row.id }, { replace: true })} aria-current={row === open} sx={{ fontWeight: row === open ? 700 : 600, textAlign: 'left' }}>{row.person.name}</Link>
          <Typography variant="body2" color="textSecondary">{row.jobTitle}</Typography>
          {status === 'DRAFT' && !row.person.isActive && <Typography variant="body2" sx={{ color: tokens.amberInk }}>Account switched off. If they left, enter their last day.</Typography>}
        </>
      ),
    },
    { label: 'Came', align: 'right', nowrap: true, render: (row) => (row.basis === 'HOURLY' ? `${row.hoursWorked} h` : row.daysWorked > 0 || row.basis === 'DAILY' ? sayDays(row.daysWorked) : '—') },
    { label: 'Pay', align: 'right', nowrap: true, render: (row) => formatMoney(row.gross) },
    { label: 'Taken off', align: 'right', nowrap: true, render: (row) => formatMoney(row.deductions) },
    { label: 'To be paid', align: 'right', nowrap: true, render: (row) => <Typography sx={{ fontWeight: 700, color: row.net < 0 ? 'error.main' : undefined }}>{formatMoney(row.net)}</Typography> },
    ...(status === 'FINAL' ? [{ label: 'Paid', render: (row) => (row.payment ? 'Yes' : '—') }] : []),
  ]

  return (
    <>
      <Box sx={{ '@media print': { display: Array.isArray(printing) ? 'none' : 'block' } }}>
        <PageHeader title={<>Payroll, <OnPaper paper={formatPaperPeriod(payroll.fromDay, payroll.toDay)}>{formatPeriod(payroll.fromDay, payroll.toDay)}</OnPaper></>} status={<StatusChip status={status} meta={PAYROLL_STATUS} />} description={status === 'FINAL' ? `Finished by ${payroll.finishedBy}.` : undefined} />
        {status === 'CANCELLED' && <Alert severity="info" sx={{ mb: 2.5 }}>Cancelled by {payroll.cancelledBy}: {payroll.cancelReason}</Alert>}
        <Box sx={{ mb: 2.5 }}>
          <Figures
            items={[
              { label: 'People', value: totals.people },
              { label: 'Pay', value: formatMoney(totals.gross) },
              { label: 'Taken off', value: formatMoney(totals.deductions) },
              { label: 'To be paid', value: formatMoney(totals.net), note: status === 'FINAL' && (totals.unpaid > 0 ? `${formatMoney(totals.unpaid)} not paid yet` : 'All paid') },
              ...(totals.employer > 0 ? [{ label: 'On top, by the hospital', value: formatMoney(totals.employer) }] : []),
            ]}
          />
        </Box>
        <Box sx={{ mb: 2.5, '@media print': { display: 'none' } }}>
          <ActionRow>
            {failed && <Alert severity={failed.error.code === 'TOTAL_CHANGED' ? 'warning' : 'error'}>{failed.error.message}</Alert>}
            {status === 'DRAFT' && <Button variant="contained" loading={finish.isPending} onClick={() => finish.mutate({ id }, { onSuccess: ({ message }) => dialogs.setNotice(message) })}>Finish payroll</Button>}
            {status === 'DRAFT' && <Button variant="outlined" loading={refresh.isPending} onClick={() => { finish.reset(); refresh.mutate({ id }, { onSuccess: ({ message }) => dialogs.setNotice(message) }) }}>Work out again</Button>}
            {status === 'FINAL' && unpaid.length > 0 && <Button variant="contained" onClick={() => pay(unpaid)}>{unpaid.length === payslips.length ? 'Write down that all were paid' : `Write down payment of the other ${unpaid.length}`}</Button>}
            {status !== 'CANCELLED' && <Button variant="outlined" color="inherit" onClick={() => print('LIST')}>Print list</Button>}
            {status !== 'CANCELLED' && <Button variant="outlined" color="inherit" onClick={download}>Download for Excel</Button>}
            {status === 'FINAL' && <Button variant="outlined" color="inherit" onClick={() => print(payslips)}>Print all payslips</Button>}
            {status !== 'CANCELLED' && hasShares && <Button variant="outlined" color="inherit" component={RouterLink} to={sharesPath({ payrollId: id })}>Doctors’ shares</Button>}
            {(status === 'DRAFT' || (status === 'FINAL' && unpaid.length === payslips.length)) && (
              <Button color="error" onClick={() => dialogs.open('cancel', { title: 'Cancel this payroll?', text: 'You can work out a new one for the same month.', fields: CANCEL_REASON_FIELDS, toPayload: (values) => ({ id, ...values }), submitLabel: 'Cancel payroll' })}>Cancel payroll</Button>
            )}
          </ActionRow>
        </Box>
        <Columns
          side={
            <>
              {open && (
                <Box sx={{ '@media print': { display: 'none' } }}>
                  <PayslipPanel
                    key={open.id}
                    payroll={payroll}
                    slip={open}
                    onPrint={() => print([open])}
                    onPay={() => pay([open])}
                    onCancelPayment={(paymentId) => dialogs.open('cancelPayment', { title: 'Cancel this payment?', text: 'For a mistake, or when the bank sent it back.', fields: CANCEL_REASON_FIELDS, toPayload: (values) => ({ id, paymentId, ...values }), submitLabel: 'Cancel payment' })}
                  />
                </Box>
              )}
              {shareWaits.length > 0 && (
                <Panel title="Share of fees that waits">
                  {shareWaits.map((person) => (
                    <Typography key={person.id} sx={{ py: 0.5 }}>
                      <Link component={RouterLink} to={sharePath(person.id, { from: payroll.fromDay, to: payroll.toDay })}>{person.name}</Link>: {signedMoney(person.amount)}{person.amount < 0 ? ' after refunds. Nothing is taken off the salary; it is set off against their next work.' : '. They are paid in another payroll for these days, so it goes into the next one.'}
                    </Typography>
                  ))}
                </Panel>
              )}
              {leftOut.length > 0 && (
                <Panel title="Not in this payroll">
                  {leftOut.map((person) => (
                    <Typography key={person.id} sx={{ py: 0.5 }}>
                      {can('hr:manage') ? <Link component={RouterLink} to={staffMemberPath(person.id)}>{person.name}</Link> : person.name}
                      {person.why === 'NO_SALARY' ? ': no salary is set' : ': paid in another payroll'}
                    </Typography>
                  ))}
                </Panel>
              )}
            </>
          }
          sideWidth="420px"
        >
          <DataTable query={{ ...query, data: payslips }} columns={columns} empty="" />
        </Columns>
      </Box>
      {Array.isArray(printing) && printing.map((slip) => (
        <Box key={slip.id} sx={{ breakAfter: 'page', '&:last-child': { breakAfter: 'auto' } }}>
          <PayslipSheet slip={slip} hospital={payroll.hospital} fromDay={payroll.fromDay} toDay={payroll.toDay} />
        </Box>
      ))}
      <FormDialogs {...dialogs} />
    </>
  )
}

export default PayrollPage
