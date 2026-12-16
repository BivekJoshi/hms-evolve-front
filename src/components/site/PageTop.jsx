import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { useSiteView } from '../../hooks/useSiteView.js'

/** The title of a page behind the front page. `above` is a line over it. */
function PageTop({ title, summary, above }) {
  const { top } = useSiteView().design
  return (
    <Box component="header" sx={{ py: { xs: 5, md: 8 }, ...top }}>
      <Container maxWidth="lg">
        {above}
        <Typography variant="h1" sx={{ maxWidth: '22ch', fontSize: 'clamp(2.3rem, 4.8vw, 3.9rem)', textWrap: 'balance', overflowWrap: 'break-word' }}>{title}</Typography>
        {summary && <Typography color="textSecondary" sx={{ mt: 2, maxWidth: 640, fontSize: { md: '1.15rem' } }}>{summary}</Typography>}
      </Container>
    </Box>
  )
}

export default PageTop
