import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useSiteView } from '../../hooks/useSiteView.js'

/**
 * One part of a hospital's page, which links lead to by its `id`. `ground` is what stands
 * behind it: PLAIN, TINT or COLOR; how that looks is the design's. `beside`: the title
 * stands left of what it names, for text that would be hard to read across the whole width.
 */
function SiteSection({ id, title, ground = 'PLAIN', beside = false, children }) {
  const { outer, inner, title: titleSx, isBeside, isCentred } = useSiteView().design.section
  const isSplit = Boolean(title) && (beside || isBeside) && !isCentred
  return (
    <Box id={id} component="section" sx={{ py: { xs: 6, md: 9 }, scrollMarginTop: 72, ...outer?.[ground] }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: isSplit ? 'minmax(0, 1fr) minmax(0, 2fr)' : 'minmax(0, 1fr)' },
            columnGap: 6,
            rowGap: { xs: 3, md: 4.5 },
            ...(isCentred && beside && { justifyItems: 'center', '& > *': { width: '100%', maxWidth: 820 } }),
            ...inner?.[ground],
          }}
        >
          {title && <Typography variant="h2" sx={{ maxWidth: 720, textWrap: 'balance', overflowWrap: 'break-word', ...(isCentred && { justifySelf: 'center', textAlign: 'center' }), ...titleSx }}>{title}</Typography>}
          <Box sx={{ minWidth: 0 }}>{children}</Box>
        </Box>
      </Container>
    </Box>
  )
}

export default SiteSection
