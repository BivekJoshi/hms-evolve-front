import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import FormDialog from '../../form/FormDialog.jsx'

/** Shows the form a page has open, and what came of it (hooks/useFormDialog.js). */
function FormDialogs({ dialog, notice, setNotice }) {
  return (
    <>
      {dialog && <FormDialog key={dialog.title} {...dialog} />}
      <Snackbar open={Boolean(notice)} autoHideDuration={4000} onClose={() => setNotice('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} sx={{ '@media print': { display: 'none' } }}>
        <Alert severity="success" variant="filled" onClose={() => setNotice('')}>{notice}</Alert>
      </Snackbar>
    </>
  )
}

export default FormDialogs
