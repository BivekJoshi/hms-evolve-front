import Button from '@mui/material/Button'
import FormDialogs from '../common/FormDialogs.jsx'
import { PRINTED_FIELDS } from '../../constants/kyb.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useCorrectHospital } from '../../hooks/usePlatformKyb.js'

/** Puts a verified hospital's name, address or PAN right, which the hospital can't do itself any more. */
function CorrectHospital({ kyb }) {
  const dialogs = useFormDialog({ correct: useCorrectHospital() })

  const open = () =>
    dialogs.open('correct', {
      title: `Correct the details of ${kyb.hospitalName}`,
      text: 'They stand on the hospital’s papers and its web page. The hospital’s admins are told that you changed them. Its web address stays as it is.',
      fields: PRINTED_FIELDS,
      initialValues: kyb,
      toPayload: (values) => ({ ...values, hospitalId: kyb.hospitalId }),
      submitLabel: 'Save',
    })

  return (
    <>
      <Button variant="outlined" color="inherit" onClick={open}>Correct details</Button>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default CorrectHospital
