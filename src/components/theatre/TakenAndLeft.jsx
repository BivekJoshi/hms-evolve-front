import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import EntryList from '../record/EntryList.jsx'
import { LAB_STATUS } from '../../constants/lab.js'
import { labOrderPath } from '../../constants/routes.js'
import { CROSS_OUT_FIELDS, IMPLANT_FIELDS, implantNumbers, SAMPLE_FIELDS, sendSampleFields } from '../../constants/theatre.js'
import { newRequestKey } from '../../helper/billMath.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

const CROSSED = { CROSSED: { label: 'Crossed out', color: 'default' }, NO_NUMBER: { label: 'No batch or serial number', color: 'warning' }, EXPIRED: { label: 'Expired before it was used', color: 'error' }, NOT_SENT: { label: 'Not with the lab yet', color: 'warning' } }

const chipOf = (status) => <StatusChip status={status} meta={CROSSED} />

function implantChip({ removedAt, expiresOn, createdAt, ...implant }) {
  if (removedAt) return chipOf('CROSSED')
  if (expiresOn && expiresOn < hospitalDay(createdAt)) return chipOf('EXPIRED')
  return !implantNumbers(implant) && chipOf('NO_NUMBER')
}

/** What was left in the patient, and what was taken out for the lab. `tests` are there for someone who may order them. */
function TakenAndLeft({ surgery, canWork, tests, dialogs }) {
  const { id, begunAt, implants, samples } = surgery
  if (!begunAt) return null
  const toSend = samples.filter(({ removedAt, labOrder }) => !removedAt && !labOrder)

  const add = (name, title, fields) => {
    const requestKey = newRequestKey()
    dialogs.open(name, { title, fields, toPayload: (values) => ({ id, requestKey, ...values }), submitLabel: 'Save' })
  }
  const crossOut = (name, line) => (
    <Button
      size="small"
      color="inherit"
      onClick={() => dialogs.open(name, { title: `Cross out ${line.name}?`, text: 'For something written down by mistake.', fields: CROSS_OUT_FIELDS, toPayload: (values) => ({ id, lineId: line.id, ...values }), submitLabel: 'Cross out' })}
    >
      Cross out
    </Button>
  )
  const send = () =>
    dialogs.open('send', {
      title: 'Send samples to the lab',
      text: 'One order for all of them. It goes on the account of the stay.',
      fields: sendSampleFields(toSend, tests),
      initialValues: Object.fromEntries(toSend.map((sample) => [`sample-${sample.id}`, true])),
      toPayload: ({ testId, isUrgent, ...ticked }) => ({ id, testIds: [Number(testId)], isUrgent, sampleIds: toSend.filter((sample) => ticked[`sample-${sample.id}`]).map((sample) => sample.id) }),
      submitLabel: 'Send',
      errorAction: ({ code }, sendAgain) => code === 'ALREADY_ORDERED' && <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [code] })}>Send anyway</Button>,
    })

  return (
    <>
      {(canWork || implants.length > 0) && (
        <Panel title="Implants" action={canWork && <Button size="small" onClick={() => add('implant', 'What was left in the patient', IMPLANT_FIELDS)}>Add</Button>}>
          <EntryList
            empty="Nothing was left in the patient."
            items={implants.map((implant) => ({
              id: implant.id,
              title: implant.name,
              isPast: Boolean(implant.removedAt),
              chip: implantChip(implant),
              lines: [
                [implant.place, implant.maker, implant.productCode].filter(Boolean).join(' · '),
                implantNumbers(implant),
                implant.expiresOn && `Expires ${formatDay(implant.expiresOn)}`,
                implant.removeReason && `Crossed out: ${implant.removeReason}`,
              ],
              by: implant.addedBy,
              action: canWork && !implant.removedAt && crossOut('removeImplant', implant),
            }))}
          />
        </Panel>
      )}
      {(canWork || samples.length > 0) && (
        <Panel title="Samples" action={canWork && <Button size="small" onClick={() => add('sample', 'What was taken out', SAMPLE_FIELDS)}>Add</Button>}>
          <EntryList
            empty="Nothing was taken out for the lab."
            items={samples.map((sample) => ({
              id: sample.id,
              title: sample.name,
              isPast: Boolean(sample.removedAt),
              chip: sample.labOrder ? <StatusChip status={sample.labOrder.status} meta={LAB_STATUS} /> : chipOf(sample.removedAt ? 'CROSSED' : 'NOT_SENT'),
              lines: [sample.note, sample.removeReason && `Crossed out: ${sample.removeReason}`],
              by: sample.addedBy,
              action: sample.labOrder ? tests && <Link component={RouterLink} to={labOrderPath(sample.labOrder.id)} sx={{ py: 0.75 }}>Lab order</Link> : canWork && !sample.removedAt && crossOut('removeSample', sample),
            }))}
          />
          {tests && toSend.length > 0 && <Button variant="contained" fullWidth sx={{ mt: 2 }} onClick={send}>Send to the lab</Button>}
        </Panel>
      )}
    </>
  )
}

export default TakenAndLeft
