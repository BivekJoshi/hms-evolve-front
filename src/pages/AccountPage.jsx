import Alert from '@mui/material/Alert'
import DevicesPanel from '../components/account/DevicesPanel.jsx'
import TwoStepPanel from '../components/account/TwoStepPanel.jsx'
import Columns from '../components/common/Columns.jsx'
import FormDialogs from '../components/common/FormDialogs.jsx'
import PageHeader from '../components/common/PageHeader.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import Panel from '../components/common/Panel.jsx'
import ChangePasswordForm from '../form/ChangePasswordForm.jsx'
import ProfileForm from '../form/ProfileForm.jsx'
import { useRenewCodes, useSecurity, useTurnOffTwoStep } from '../hooks/useAuth.js'
import { useFormDialog } from '../hooks/useFormDialog.js'

/** You, and how your account is protected. */
function AccountPage() {
  const { data: security, isPending, error } = useSecurity()
  const dialogs = useFormDialog({ renew: useRenewCodes(), off: useTurnOffTwoStep() })

  return (
    <>
      <PageHeader title="Your account" />
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={
          <>
            {isPending && <PageLoader />}
            {error && <Alert severity="error">{error.message}</Alert>}
            {security && (
              <>
                <TwoStepPanel isOn={security.twoStepOn} codesLeft={security.codesLeft} dialogs={dialogs} />
                <DevicesPanel sessions={security.sessions} />
              </>
            )}
          </>
        }
      >
        <Panel title="Profile" note="The name your colleagues see, and how to reach you.">
          <ProfileForm />
        </Panel>
        <Panel title="Password" note="Changing it signs you out on your other devices.">
          <ChangePasswordForm />
        </Panel>
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default AccountPage
