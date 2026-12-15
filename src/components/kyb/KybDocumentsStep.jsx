import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined'
import DocumentList from './DocumentList.jsx'
import { kybDocumentUrl } from '../../api/kyb.js'
import {
  ACCEPTED_FILE_INPUT,
  ACCEPTED_FILE_TYPES,
  DOCUMENT_TYPES,
  MAX_FILE_MB,
} from '../../constants/kyb.js'
import { useDeleteKybDocument, useUploadKybDocument } from '../../hooks/useKyb.js'
import { tokens } from '../../theme/tokens.js'

/** One row per document type: what it is, what's uploaded, and an upload button. */
function KybDocumentsStep({ documents }) {
  const upload = useUploadKybDocument()
  const remove = useDeleteKybDocument()
  const [fileError, setFileError] = useState('')

  const handleFile = (type) => (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // let the same file be chosen again
    if (!file) return

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      setFileError(`${file.name} isn't a PDF, JPG or PNG file.`)
      return
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`${file.name} is larger than ${MAX_FILE_MB} MB. Upload a smaller file.`)
      return
    }
    setFileError('')
    upload.mutate({ type, file })
  }

  const error = fileError || upload.error?.message || remove.error?.message

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {DOCUMENT_TYPES.map((type) => {
          const files = documents.filter((document) => document.type === type.value)
          const uploading = upload.isPending && upload.variables?.type === type.value
          const inputId = `upload-${type.value}`

          return (
            <Box
              component="li"
              key={type.value}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr auto' },
                gap: 1.5,
                py: 2.5,
                borderTop: `1px solid ${tokens.line}`,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                  <Typography variant="h3" component="h3" sx={{ fontSize: '1rem' }}>
                    {type.label}
                  </Typography>
                  {type.required && (
                    <Chip
                      size="small"
                      label={files.length ? 'Uploaded' : 'Required'}
                      color={files.length ? 'success' : 'warning'}
                      variant="outlined"
                    />
                  )}
                </Box>
                {type.hint && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {type.hint}
                  </Typography>
                )}
                <DocumentList
                  documents={files}
                  urlFor={kybDocumentUrl}
                  onDelete={(id) => remove.mutate(id)}
                  deletingId={remove.isPending ? remove.variables : null}
                />
              </Box>

              <Box sx={{ alignSelf: 'start' }}>
                <input
                  id={inputId}
                  type="file"
                  accept={ACCEPTED_FILE_INPUT}
                  onChange={handleFile(type.value)}
                  style={{ display: 'none' }}
                />
                <Button
                  component="label"
                  htmlFor={inputId}
                  variant="outlined"
                  color="inherit"
                  startIcon={<UploadFileOutlined />}
                  loading={uploading}
                  disabled={upload.isPending}
                >
                  {files.length ? 'Upload another' : 'Upload'}
                </Button>
              </Box>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

export default KybDocumentsStep
