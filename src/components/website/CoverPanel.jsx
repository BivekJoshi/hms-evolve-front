import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'
import Panel from '../common/Panel.jsx'
import { coverUrl } from '../../api/website.js'
import { useRemoveCover, useSaveCover } from '../../hooks/useWebsite.js'

/** The large picture at the top of the page. It is saved at once. Until there is one, a drawing stands there (components/site/HospitalDrawing.jsx). The overview leads here by its id. */
function CoverPanel({ coverAt }) {
  const save = useSaveCover()
  const remove = useRemoveCover()
  const error = save.error ?? remove.error

  const choose = (event) => {
    const [file] = event.target.files
    event.target.value = '' // so that the same file can be chosen again
    remove.reset()
    if (file) save.mutate(file)
  }

  return (
    <Box id="picture" sx={{ scrollMarginTop: 96 }}>
      <Panel title="Picture" note={`Your building, or your team. Show patients only with their consent.${coverAt ? '' : ' Until you choose one, a drawing in your colours stands there.'}`}>
        {coverAt && <Box component="img" crossOrigin="use-credentials" src={coverUrl(coverAt)} alt="The picture on your page" sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 2, mb: 1.5 }} />}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="outlined" component="label" startIcon={<UploadFileOutlined />} loading={save.isPending}>
            {coverAt ? 'Choose another' : 'Choose a picture'}
            <input type="file" hidden accept="image/png,image/jpeg,image/webp" aria-label="Picture" onChange={choose} />
          </Button>
          {coverAt && (
            <Button
              color="inherit"
              loading={remove.isPending}
              onClick={() => {
                save.reset()
                remove.mutate()
              }}
            >
              Remove
            </Button>
          )}
        </Box>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error.message}</Alert>}
      </Panel>
    </Box>
  )
}

export default CoverPanel
