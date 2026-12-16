import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { BROKEN_FIELDS, DUE_STATE, EQUIPMENT_EVENTS, EQUIPMENT_FIELDS, EQUIPMENT_STATUS, equipmentPayload, EVENT_FORMS } from '../../constants/equipment.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAddEquipmentEvent, useEquipment, useReportBroken, useSaveEquipment } from '../../hooks/useEquipment.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

const months = (count) => (count === 1 ? 'every month' : `every ${count} months`)

/** One machine: when it is due, and everything that happened to it. */
function EquipmentPage() {
  const { equipmentId } = useParams()
  const { can } = useAuth()
  const { data: item, isPending, error } = useEquipment(equipmentId)
  const dialogs = useFormDialog({ save: useSaveEquipment(), broken: useReportBroken(), event: useAddEquipmentEvent() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, status, events } = item
  const canManage = can('equipment:manage')
  const isInUse = status !== 'RETIRED'

  const write = (kind) => {
    const requestKey = newRequestKey()
    const { title, text, fields, submitLabel } = EVENT_FORMS[kind]
    dialogs.open('event', { title, text, fields, submitLabel, initialValues: { day: hospitalDay() }, toPayload: (values) => ({ id, kind, requestKey, ...values }) })
  }
  const reportBroken = () => {
    const requestKey = newRequestKey()
    dialogs.open('broken', { title: `${item.name} is broken`, text: canManage ? undefined : 'The admin gets a notice.', fields: BROKEN_FIELDS, toPayload: (values) => ({ id, requestKey, ...values }), submitLabel: 'Report' })
  }
  const change = () =>
    dialogs.open('save', { title: 'Change the details', fields: EQUIPMENT_FIELDS, initialValues: item, toPayload: (values) => ({ id, ...equipmentPayload(values) }), submitLabel: 'Save' })

  const dates = [
    ['Service', item.nextServiceOn, item.serviceEvery && months(item.serviceEvery)],
    ['Calibration', item.nextCalibrationOn, item.calibrateEvery && months(item.calibrateEvery)],
    ['Warranty until', item.warrantyUntil],
  ].filter(([, day]) => day)

  return (
    <>
      <RecordHeader
        name={item.name}
        status={
          <>
            <StatusChip status={status} meta={EQUIPMENT_STATUS} />
            {item.state !== 'OK' && <StatusChip status={item.state} meta={DUE_STATE} />}
          </>
        }
        facts={[
          ['Where', item.place],
          ['Maker', item.maker],
          ['Model', item.model],
          ['Serial number', item.serialNo],
          ['Bought on', item.boughtOn && formatDay(item.boughtOn)],
        ]}
        action={canManage && isInUse && <Button variant="outlined" color="inherit" onClick={change}>Change</Button>}
      />
      <Columns
        side={
          <Panel title="Next due">
            {dates.length === 0 && <Typography color="textSecondary">No service or calibration is planned.</Typography>}
            <Box component="dl" sx={{ m: 0, display: 'grid', gap: 1.25 }}>
              {dates.map(([label, day, every]) => (
                <div key={label}>
                  <Typography component="dt" variant="body2" color="textSecondary">{[label, every].filter(Boolean).join(', ')}</Typography>
                  <Typography component="dd" color={isInUse && day < hospitalDay() && label !== 'Warranty until' ? 'error' : undefined} sx={{ m: 0, fontWeight: 600 }}>{formatDay(day)}</Typography>
                </div>
              ))}
            </Box>
            {item.note && <Typography sx={{ mt: dates.length ? 2 : 1, whiteSpace: 'pre-line' }}>{item.note}</Typography>}
          </Panel>
        }
      >
        {(canManage ? isInUse : status === 'IN_USE') && (
          <ActionRow>
            {canManage && status === 'BROKEN' && <Button variant="contained" onClick={() => write('REPAIR')}>It works again</Button>}
            {canManage && <Button variant="outlined" onClick={() => write('SERVICE')}>Serviced</Button>}
            {canManage && <Button variant="outlined" onClick={() => write('CALIBRATION')}>Calibrated</Button>}
            {status === 'IN_USE' && <Button variant="outlined" color="error" onClick={reportBroken}>It’s broken</Button>}
            {canManage && <Button color="inherit" onClick={() => write('RETIRED')}>Take out of use</Button>}
          </ActionRow>
        )}
        <Panel title="History">
          <EntryList
            empty="Nothing happened yet. Services, calibrations and repairs are kept here."
            items={events.map((event) => ({
              id: event.id,
              title: `${EQUIPMENT_EVENTS[event.kind]}, ${formatDay(event.day)}`,
              lines: [event.note, event.doneBy && `Done by ${event.doneBy}`],
              by: `Written by ${event.createdBy}`,
            }))}
          />
        </Panel>
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default EquipmentPage
