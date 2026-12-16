import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { CANCEL_SEND_OUT_FIELDS, SEND_OUT_STATUS, sendOutFields, toSendOut } from '../../constants/labSafety.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCancelSendOut, useSendAway } from '../../hooks/useLab.js'
import { useOutsideLabs } from '../../hooks/useLabSafety.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatMoment } from '../../utils/hospitalTime.js'

/** Tests of this order that another laboratory measures. `toSend` are those that still can go. Nothing shows until the hospital has such a laboratory. */
function SendOutsPanel({ order, toSend }) {
  const { data: labs = [] } = useOutsideLabs()
  const { open, ...dialogs } = useFormDialog({ send: useSendAway(), cancel: useCancelSendOut() })
  const canSend = toSend.length > 0 && labs.some((lab) => lab.isActive)
  if (!canSend && !order.sendOuts.length) return null

  const openSend = () => {
    const requestKey = newRequestKey()
    open('send', {
      title: 'Send to another lab',
      fields: sendOutFields(labs, toSend),
      initialValues: toSend.length === 1 ? { [`test-${toSend[0].id}`]: true } : undefined,
      toPayload: (values) => ({ id: order.id, requestKey, ...toSendOut(values) }),
      submitLabel: 'Send',
    })
  }

  return (
    <Panel title="Other labs" action={canSend && <Button size="small" variant="outlined" onClick={openSend}>Send to another lab</Button>}>
      {order.sendOuts.length === 0 && <Typography color="textSecondary">Nothing of this order was sent away.</Typography>}
      {order.sendOuts.map((item) => (
        <Box key={item.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flexWrap: 'wrap', py: 1.25, borderTop: `1px solid ${tokens.line}` }}>
          <Box sx={{ flex: 1, minWidth: 180 }}>
            <Typography sx={{ fontWeight: 600 }}>{item.tests.map((test) => test.name).join(', ')}</Typography>
            <Typography variant="body2" color="textSecondary">
              {[item.lab.name, item.lab.phone?.replaceAll('-', '\u2011'), `sent ${formatMoment(item.createdAt)} by ${item.sentBy}`, item.carrier && `with ${item.carrier}`, item.reference && `their number ${item.reference}`].filter(Boolean).join(', ')}
            </Typography>
            {item.status === 'SENT' && item.expectedOn && (
              <Typography variant="body2" sx={{ fontWeight: 600, color: item.isLate ? 'error.main' : undefined }}>{item.isLate ? 'Was expected' : 'Expected'} {formatDay(item.expectedOn)}</Typography>
            )}
            {item.cancelReason && <Typography variant="body2">{item.cancelReason}</Typography>}
          </Box>
          <StatusChip status={item.status} meta={SEND_OUT_STATUS} />
          {item.status === 'SENT' && (
            <Button
              size="small"
              color="error"
              onClick={() => open('cancel', { title: `Cancel sending to ${item.lab.name}?`, text: 'These tests are done here again.', fields: CANCEL_SEND_OUT_FIELDS, toPayload: (values) => ({ id: order.id, sendOutId: item.id, ...values }), submitLabel: 'Cancel sending' })}
            >
              Cancel
            </Button>
          )}
        </Box>
      ))}
      <FormDialogs {...dialogs} />
    </Panel>
  )
}

export default SendOutsPanel
