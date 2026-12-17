import { useState } from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined'
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import SitePicture from '../SitePicture.jsx'

const onDark = { color: '#FFFFFF', bgcolor: 'rgba(0, 0, 0, 0.55)', '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.8)' } }

/** Pictures side by side. One opens across the screen, and the arrows lead to the next. */
function Gallery({ section: { items } }) {
  const [open, setOpen] = useState(null)
  const shown = open === null ? null : items[open]
  const move = (by) => setOpen((open + by + items.length) % items.length)
  const onKeyDown = ({ key }) => {
    if (key === 'ArrowRight') move(1)
    if (key === 'ArrowLeft') move(-1)
  }

  return (
    <>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: 2 }}>
        {items.map(({ picture, caption }, index) => (
          <Box key={index} component="li">
            <ButtonBase onClick={() => setOpen(index)} aria-label={`Larger: ${caption ?? picture.alt ?? `picture ${index + 1}`}`} sx={{ display: 'block', width: '100%', overflow: 'hidden', borderRadius: 2, '&:hover img': { transform: 'scale(1.03)' } }}>
              <SitePicture picture={picture} sx={{ aspectRatio: '4 / 3', transition: 'transform 300ms ease', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }} />
            </ButtonBase>
            {caption && <Typography variant="body2" sx={{ mt: 1 }}>{caption}</Typography>}
          </Box>
        ))}
      </Box>
      {shown && (
        <Dialog open onClose={() => setOpen(null)} onKeyDown={onKeyDown} maxWidth={false} aria-label="Picture" slotProps={{ paper: { sx: { m: 2, minWidth: 'min(320px, 100%)', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 32px)', bgcolor: '#0B1215', color: '#FFFFFF' } } }}>
          <SitePicture picture={shown.picture} loading="eager" sx={{ alignSelf: 'center', width: 'auto', maxWidth: '100%', maxHeight: 'calc(100vh - 110px)', objectFit: 'contain' }} />
          <Typography sx={{ px: 2, py: 1.5, minHeight: 52 }}>{shown.caption}</Typography>
          <IconButton aria-label="Close" onClick={() => setOpen(null)} sx={{ position: 'absolute', top: 8, right: 8, ...onDark }}><CloseOutlined /></IconButton>
          {items.length > 1 && (
            <Box sx={{ position: 'absolute', bottom: 6, right: 8, display: 'flex', gap: 1 }}>
              <IconButton aria-label="The one before" onClick={() => move(-1)} sx={onDark}><ArrowBackOutlined /></IconButton>
              <IconButton aria-label="The next" onClick={() => move(1)} sx={onDark}><ArrowForwardOutlined /></IconButton>
            </Box>
          )}
        </Dialog>
      )}
    </>
  )
}

export default Gallery
