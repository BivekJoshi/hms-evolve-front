import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import UploadButton from './UploadButton.jsx'
import { fileUrl } from '../../api/website.js'
import { useSiteFiles } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'

/** Choose one from the library, or put a new one in. `kind` is "picture", or "file" for a PDF. */
function LibraryDialog({ kind, chosenId, onChoose, onClose }) {
  const { data = [], isPending, error } = useSiteFiles()
  const isFile = kind === 'file'
  const shown = data.filter((file) => file.isPicture !== isFile)

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{isFile ? 'Choose a file' : 'Choose a picture'}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error.message}</Alert>}
        {!isPending && !error && shown.length === 0 && <Typography color="textSecondary" sx={{ py: 4, textAlign: 'center' }}>{isFile ? 'No PDFs yet. Upload the first one.' : 'No pictures yet. Upload the first one.'}</Typography>}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 1.5, p: 0.5 }}>
          {shown.map((file) => (
            <ButtonBase key={file.id} onClick={() => onChoose(file)} aria-pressed={file.id === chosenId} sx={{ flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', textAlign: 'left', borderRadius: 2, overflow: 'hidden', border: `1px solid ${tokens.line}`, ...(file.id === chosenId && { outline: `3px solid ${tokens.ward}` }), '&:hover': { borderColor: tokens.slate } }}>
              {file.isPicture ? (
                <Box component="img" crossOrigin="use-credentials" loading="lazy" src={fileUrl(file.key)} alt={file.alt ?? ''} sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', bgcolor: tokens.mist }} />
              ) : (
                <Box sx={{ display: 'grid', placeItems: 'center', aspectRatio: '4 / 3', bgcolor: tokens.mist, color: tokens.slate }}><DescriptionOutlined fontSize="large" /></Box>
              )}
              <Typography variant="body2" sx={{ p: 1, overflowWrap: 'anywhere' }}>{file.name}</Typography>
            </ButtonBase>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, justifyContent: 'space-between' }}>
        <UploadButton onlyFiles={isFile} onAdded={onChoose} />
        <Button color="inherit" onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  )
}

export default LibraryDialog
