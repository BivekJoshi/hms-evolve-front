import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import AnywayButton from '../../components/blood/AnywayButton.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { BAR_FIELDS, DONATION_FIELDS, DONOR_FIELDS, END_BAR_FIELDS, toDonation, UNIT_STATE } from '../../constants/blood.js'
import { bloodUnitPath } from '../../constants/routes.js'
import { sayBlood } from '../../helper/blood.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useBloodChange, useBloodDonor } from '../../hooks/useBlood.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { describeAge, formatMoment, formatPastDay, hospitalDay } from '../../utils/hospitalTime.js'

const BARRED = { BARRED: { label: 'May not give', color: 'error' } }

/** One donor: what they gave, which patient got each unit, and whether they may give again. */
function BloodDonorPage() {
  const { donorId } = useParams()
  const { data: donor, isPending, error } = useBloodDonor(donorId)
  const dialogs = useFormDialog({ change: useBloodChange() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const path = `donors/${donor.id}`
  const change = () =>
    dialogs.open('change', {
      title: 'Change the details',
      fields: DONOR_FIELDS,
      initialValues: { ...donor, patientNo: donor.patient?.patientNo },
      toPayload: (values) => ({ path, method: 'put', ...values }),
      submitLabel: 'Save',
      errorAction: (failure, sendAgain) => <AnywayButton error={failure} sendAgain={sendAgain} labels={{ DONOR_EXISTS: 'Save anyway' }} />,
    })
  const donate = () => {
    const requestKey = newRequestKey()
    dialogs.open('change', {
      title: `${donor.name} gives blood`,
      text: 'Each bag becomes a unit with a number of its own. All bags of this donation are entered together.',
      fields: DONATION_FIELDS,
      initialValues: { donatedOn: hospitalDay() },
      toPayload: (values) => ({ path: `${path}/donations`, requestKey, ...toDonation(values) }),
      submitLabel: 'Save donation',
    })
  }
  const bar = () => dialogs.open('change', { title: `${donor.name} may not give blood`, fields: BAR_FIELDS, toPayload: (values) => ({ path: `${path}/bars`, ...values }), submitLabel: 'Save' })
  const endBar = (row) => dialogs.open('change', { title: `${donor.name} may give again?`, text: row.reason, fields: END_BAR_FIELDS, toPayload: (values) => ({ path: `${path}/bars/${row.id}/end`, ...values }), submitLabel: 'May give again' })

  return (
    <>
      <RecordHeader
        name={donor.name}
        status={donor.isBarred && <StatusChip status="BARRED" meta={BARRED} />}
        facts={[
          ['Donor number', donor.donorNo],
          ['Age', describeAge(donor)],
          ['Phone', donor.phone],
          ['Address', donor.address],
          ['Patient here', donor.patient && `${donor.patient.name}, no. ${donor.patient.patientNo}`],
          ['Last gave', donor.lastDonatedOn && formatPastDay(donor.lastDonatedOn)],
          ['Note', donor.note],
        ]}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button color="inherit" onClick={change}>Change</Button>
            {!donor.isBarred && <Button variant="contained" onClick={donate}>Add a donation</Button>}
          </Box>
        }
      />
      <Columns
        side={
          <Panel title="May not give" action={<Button size="small" variant="outlined" onClick={bar}>Add</Button>}>
            <EntryList
              empty="Nothing speaks against it."
              items={donor.bars.map((row) => ({
                id: row.id,
                title: row.reason,
                isPast: !row.isOpen,
                lines: [row.untilDay && `Until ${formatPastDay(row.untilDay)}`, row.endedAt && `Ended by ${row.endedBy}: ${row.endNote}`],
                by: `${row.setBy}, ${formatMoment(row.createdAt)}`,
                action: row.isOpen && <Button size="small" color="inherit" onClick={() => endBar(row)}>End it</Button>,
              }))}
            />
          </Panel>
        }
      >
        {donor.donations.length === 0 && <Panel title="Donations"><EntryList items={[]} empty="No donation yet." /></Panel>}
        {donor.donations.map((donation) => (
          <Panel key={donation.id} title={`Gave on ${formatPastDay(donation.donatedOn)}`} note={`${donation.fitNote} (${donation.takenBy})`}>
            <EntryList
              items={donation.units.map((unit) => ({
                id: unit.id,
                title: <Link component={RouterLink} to={bloodUnitPath(unit.id)}>Unit {unit.unitNo}, {sayBlood(unit)}</Link>,
                chip: <StatusChip status={unit.state} meta={UNIT_STATE} />,
                lines: [unit.givenTo && `Given to ${unit.givenTo.name}, patient ${unit.givenTo.patientNo}, ${formatMoment(unit.givenTo.startedAt)}${unit.givenTo.hadReaction ? '. The patient reacted to it' : ''}`],
              }))}
            />
          </Panel>
        ))}
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default BloodDonorPage
