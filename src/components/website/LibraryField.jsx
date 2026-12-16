import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import ImageOutlined from '@mui/icons-material/ImageOutlined'
import LibraryDialog from './LibraryDialog.jsx'
import { fileUrl } from '../../api/website.js'
import { useSiteFiles } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'

/** One picture or file from the library, by its id. `kind` is "picture" or "file". */
function LibraryField({ label, kind, value, onChange }) {
  const { data: files } = useSiteFiles()
  const [isOpen, setIsOpen] = useState(false)
  const file = files?.find((other) => other.id === value)
  const isGone = Boolean(value && files && !file)
  const Icon = kind === 'file' ? DescriptionOutlined : ImageOutlined

  return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      {file?.isPicture ? (
        <Box component="img" crossOrigin="use-credentials" src={fileUrl(file.key)} alt={file.alt ?? ''} sx={{ width: 76, height: 57, flexShrink: 0, objectFit: 'cover', borderRadius: 1, bgcolor: tokens.mist }} />
      ) : (
        <Box aria-hidden sx={{ width: 76, height: 57, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 1, border: `1px dashed ${tokens.lineStrong}`, color: tokens.slate }}><Icon /></Box>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{file?.name ?? label}</Typography>
        {isGone && <Typography variant="body2" color="error">This one was deleted. Choose another.</Typography>}
        {file?.isPicture && !file.alt && <Typography variant="body2" color="textSecondary">No description yet, for people who can’t see it</Typography>}
        <Box sx={{ display: 'flex', gap: 0.5, ml: -1 }}>
          <Button size="small" onClick={() => setIsOpen(true)}>{value ? 'Change' : 'Choose'}</Button>
          {value && <Button size="small" color="inherit" onClick={() => onChange(null)}>Remove</Button>}
        </Box>
      </Box>
      {isOpen && (
        <LibraryDialog
          kind={kind}
          chosenId={value}
          onClose={() => setIsOpen(false)}
          onChoose={(chosen) => {
            onChange(chosen.id)
            setIsOpen(false)
          }}
        />
      )}
    </Box>
  )
}

export default LibraryField
