import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'
import { useAddFile } from '../../hooks/useWebsiteContent.js'

const PICTURES = 'image/png,image/jpeg,image/webp'

/** Puts pictures, or with `withFiles` also PDFs, into the library, one after the other. `onAdded(file)` gets each as it is kept. */
function UploadButton({ withFiles = false, onlyFiles = false, onAdded, size, variant = 'outlined' }) {
  const add = useAddFile()
  const [left, setLeft] = useState(0)
  const [errors, setErrors] = useState([])

  const upload = async (event) => {
    const chosen = [...event.target.files]
    event.target.value = '' // so that the same file can be chosen again
    setErrors([])
    for (const [index, file] of chosen.entries()) {
      setLeft(chosen.length - index)
      const name = file.name.replace(/\.[^.]+$/, '').slice(0, 150) || 'File'
      try {
        const { file: kept } = await add.mutateAsync({ file, name })
        onAdded?.(kept)
      } catch (error) {
        setErrors((current) => [...current, `${file.name}: ${error.message}`])
      }
    }
    setLeft(0)
  }

  return (
    <Box>
      <Button variant={variant} size={size} component="label" startIcon={<UploadFileOutlined />} loading={left > 0} loadingPosition="start">
        {left > 1 ? `${left} left` : onlyFiles ? 'Upload a PDF' : withFiles ? 'Upload pictures or PDFs' : 'Upload a picture'}
        <input type="file" hidden multiple={withFiles} accept={onlyFiles ? 'application/pdf' : withFiles ? `${PICTURES},application/pdf` : PICTURES} aria-label="Upload" onChange={upload} />
      </Button>
      {errors.map((error) => <Alert key={error} severity="error" sx={{ mt: 1 }}>{error}</Alert>)}
    </Box>
  )
}

export default UploadButton
