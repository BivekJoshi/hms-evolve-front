import Box from '@mui/material/Box'
import { useSiteView } from '../../hooks/useSiteView.js'

/** A picture from the hospital's library, `{ key, alt }`. */
function SitePicture({ picture, sx, ...props }) {
  const { source } = useSiteView()
  return <Box component="img" crossOrigin="use-credentials" src={source.fileUrl(picture.key)} alt={picture.alt ?? ''} loading="lazy" sx={{ display: 'block', width: '100%', objectFit: 'cover', ...sx }} {...props} />
}

export default SitePicture
