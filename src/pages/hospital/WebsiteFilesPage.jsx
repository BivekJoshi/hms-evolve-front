import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import UploadButton from '../../components/website/UploadButton.jsx'
import { fileUrl } from '../../api/website.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useRemoveFile, useSaveFile, useSiteFiles } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'
import { formatBytes } from '../../utils/format.js'

const NAME_FIELD = { name: 'name', label: 'Name', required: true, full: true, maxLength: 150, hint: 'For you, to find it again' }
const PICTURE_FIELDS = [NAME_FIELD, { name: 'alt', label: 'What is on it', full: true, maxLength: 200, hint: 'Read out to people who can’t see it: “The entrance, with the ambulance ramp on the left”' }]
const FILE_FIELDS = [{ ...NAME_FIELD, hint: 'Visitors see this name, unless a page gives it another' }]

function FileCard({ file, onEdit, onRemove }) {
  const { key, name, alt, isPicture, fileSize } = file
  return (
    <Paper component="li" variant="outlined" sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', borderColor: tokens.line }}>
      {isPicture ? (
        <Box component="img" crossOrigin="use-credentials" loading="lazy" src={fileUrl(key)} alt={alt ?? ''} sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'contain', bgcolor: tokens.mist }} />
      ) : (
        <Box sx={{ display: 'grid', placeItems: 'center', aspectRatio: '4 / 3', bgcolor: tokens.mist, color: tokens.slate }}><DescriptionOutlined sx={{ fontSize: 44 }} /></Box>
      )}
      <Box sx={{ p: 1.5, flex: 1 }}>
        <Link href={fileUrl(key)} target="_blank" color="inherit" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{name}</Link>
        <Typography variant="body2" color="textSecondary">{isPicture ? (alt ?? 'No description yet') : 'PDF'}, {formatBytes(fileSize)}</Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 0.5, px: 0.5, pb: 1 }}>
        <Button size="small" onClick={onEdit}>{isPicture ? 'Name and describe' : 'Rename'}</Button>
        <Button size="small" color="error" onClick={onRemove} sx={{ ml: 'auto' }}>Delete</Button>
      </Box>
    </Paper>
  )
}

/** The library for the web page: pictures, and PDFs to download. */
function WebsiteFilesPage() {
  const { data: files, isPending, error } = useSiteFiles()
  const dialogs = useFormDialog({ edit: useSaveFile(), remove: useRemoveFile() })

  const edit = (file) => dialogs.open('edit', { title: file.isPicture ? 'Name and describe' : 'Rename', fields: file.isPicture ? PICTURE_FIELDS : FILE_FIELDS, initialValues: file, toPayload: (values) => ({ id: file.id, ...values }), submitLabel: 'Save' })
  const remove = (file) => dialogs.open('remove', { title: `Delete “${file.name}”?`, text: 'It can’t be brought back. One that a page or a piece of news shows is kept until you take it out there.', fields: [], toPayload: () => ({ id: file.id }), submitLabel: 'Delete' })

  return (
    <Box>
      <PageHeader title="Pictures and files" description="For your pages and news. Show patients only with their consent, and nobody’s papers: whoever has a file’s address can open it." action={<UploadButton withFiles variant="contained" size="large" />} />
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {files?.length === 0 && <Paper variant="outlined" sx={{ px: 3, py: 7, borderColor: tokens.line, textAlign: 'center' }}><Typography color="textSecondary">Nothing here yet. Start with your building, your team at work, and the forms patients have to fill in.</Typography></Paper>}
      {files?.length > 0 && (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: 2 }}>
          {files.map((file) => <FileCard key={file.id} file={file} onEdit={() => edit(file)} onRemove={() => remove(file)} />)}
        </Box>
      )}
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WebsiteFilesPage
