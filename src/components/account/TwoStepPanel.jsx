import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import ActionRow from '../common/ActionRow.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import RecoveryCodes from './RecoveryCodes.jsx'
import TwoStepSetup from './TwoStepSetup.jsx'
import { FEW_CODES, PROVE_FIELDS, TWO_STEP } from '../../constants/account.js'

/** A second step after the password. `dialogs` are the page's, with `renew` and `off`. */
function TwoStepPanel({ isOn, codesLeft, dialogs }) {
  const [settingUp, setSettingUp] = useState(false)
  const [newCodes, setNewCodes] = useState(null)

  const renew = () =>
    dialogs.open('renew', {
      title: 'Make new recovery codes',
      text: 'The ones you have now stop working.',
      fields: PROVE_FIELDS,
      submitLabel: 'Make new codes',
      onSaved: ({ codes }) => setNewCodes(codes),
    })
  const turnOff = () =>
    dialogs.open('off', {
      title: 'Turn off two-step sign-in?',
      text: 'After this, anyone who knows your password can sign in as you.',
      fields: PROVE_FIELDS,
      submitLabel: 'Turn off',
    })

  return (
    <Panel title="Two-step sign-in" action={<StatusChip status={String(isOn)} meta={TWO_STEP} />}>
      <Typography sx={{ mb: 2 }}>
        {isOn
          ? `After your password you also enter a code from your phone. You have ${codesLeft} of 10 recovery codes left, for when you don’t have your phone.`
          : 'After your password you also enter a code from an app on your phone. Someone who finds out your password still can’t get in.'}
      </Typography>
      {isOn && codesLeft < FEW_CODES && <Alert severity="warning" sx={{ mb: 2 }}>Make new recovery codes before these run out.</Alert>}
      <ActionRow>
        {isOn ? (
          <>
            <Button variant="outlined" onClick={renew}>New recovery codes</Button>
            <Button color="inherit" onClick={turnOff}>Turn off</Button>
          </>
        ) : (
          <Button variant="contained" onClick={() => setSettingUp(true)}>Turn on</Button>
        )}
      </ActionRow>
      {settingUp && <TwoStepSetup onClose={() => setSettingUp(false)} />}
      {newCodes && (
        <Dialog open maxWidth="sm" fullWidth>
          <DialogTitle>Your new recovery codes</DialogTitle>
          <DialogContent><RecoveryCodes codes={newCodes} /></DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button variant="contained" onClick={() => setNewCodes(null)}>I have kept them</Button>
          </DialogActions>
        </Dialog>
      )}
    </Panel>
  )
}

export default TwoStepPanel
