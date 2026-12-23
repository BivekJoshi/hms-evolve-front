import Box from '@mui/material/Box'
import { tokens } from '../../../theme/tokens.js'

/** Under a part of the bed: what it is, and the department that looks after it. */
function PartName({ module, ref, style }) {
  return (
    <Box
      component="li"
      ref={ref}
      style={style}
      sx={{ position: 'absolute', left: 0, top: 0, pt: { xs: 0.5, md: 1 }, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.3, pointerEvents: 'none' }}
    >
      <Box component="span" sx={{ display: { xs: 'none', md: 'block' }, fontSize: '0.8125rem', color: 'text.secondary' }}>
        {module.part}
      </Box>
      <Box component="span" sx={{ typography: 'h3', fontSize: { xs: '0.75rem', md: '1.0625rem' }, textShadow: `0 0 12px ${tokens.linen}, 0 0 4px ${tokens.linen}` }}>
        {module.shortTitle && <Box component="span" sx={{ display: { md: 'none' } }}>{module.shortTitle}</Box>}
        <Box component="span" sx={module.shortTitle && { display: { xs: 'none', md: 'inline' } }}>{module.title}</Box>
      </Box>
    </Box>
  )
}

export default PartName
