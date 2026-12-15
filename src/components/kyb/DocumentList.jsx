import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import ImageOutlined from '@mui/icons-material/ImageOutlined'
import PictureAsPdfOutlined from '@mui/icons-material/PictureAsPdfOutlined'
import { formatBytes } from '../../utils/format.js'

/** Uploaded files: open in a new tab, and remove when `onDelete` is given. */
function DocumentList({ documents, urlFor, onDelete, deletingId }) {
  if (!documents.length) return null

  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 0.5 }}>
      {documents.map((document) => {
        const Icon = document.mimeType === 'application/pdf' ? PictureAsPdfOutlined : ImageOutlined
        return (
          <Box component="li" key={document.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Icon fontSize="small" sx={{ color: 'text.secondary', flexShrink: 0 }} aria-hidden />
            <Link
              href={urlFor(document.id)}
              target="_blank"
              rel="noopener"
              underline="hover"
              sx={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {document.fileName}
            </Link>
            <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', flexShrink: 0 }}>
              {formatBytes(document.sizeBytes)}
            </Typography>
            {onDelete && (
              <IconButton
                size="small"
                aria-label={`Remove ${document.fileName}`}
                onClick={() => onDelete(document.id)}
                disabled={deletingId === document.id}
                sx={{ ml: 'auto' }}
              >
                <DeleteOutlined fontSize="small" />
              </IconButton>
            )}
          </Box>
        )
      })}
    </Box>
  )
}

export default DocumentList
