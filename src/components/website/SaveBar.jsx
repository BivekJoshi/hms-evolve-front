import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import UnsavedGuard from '../common/UnsavedGuard.jsx'
import { tokens } from '../../theme/tokens.js'

/**
 * Stands at the foot of the screen while a form has changes that are not saved, asks
 * before they are lost, and says when they are saved. `save` is the form's mutation;
 * the button submits the form around it. `onAnyway` saves over what somebody else has changed meanwhile.
 */
function SaveBar({ hasChanges, save, onUndo, onAnyway, label = 'Save changes' }) {
  return (
    <>
      {hasChanges && (
        <Paper elevation={0} role="status" sx={{ position: 'sticky', bottom: 16, zIndex: 2, mt: 2.5, p: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, border: `1px solid ${tokens.lineStrong}`, boxShadow: '0 12px 32px -12px rgba(20, 35, 43, 0.28)' }}>
          {save.isError ? <Alert severity="error" sx={{ flex: '1 1 300px' }} action={save.error.code === 'CHANGED' ? <Button color="inherit" size="small" onClick={onAnyway}>Save mine anyway</Button> : undefined}>{save.error.message}</Alert> : <Typography sx={{ flex: '1 1 200px', px: 1 }}>You have changes that are not saved.</Typography>}
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <Button color="inherit" disabled={save.isPending} onClick={onUndo}>Undo</Button>
            <Button type="submit" variant="contained" loading={save.isPending}>{label}</Button>
          </Box>
        </Paper>
      )}
      <Snackbar open={save.isSuccess && !hasChanges} autoHideDuration={4000} onClose={save.reset} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={save.reset}>{save.data?.message}</Alert>
      </Snackbar>
      <UnsavedGuard hasChanges={hasChanges} />
    </>
  )
}

export default SaveBar
