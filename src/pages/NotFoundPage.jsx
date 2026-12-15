import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { ROUTES } from '../constants/routes.js'

function NotFoundPage() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 16 }, textAlign: 'center' }}>
      <Typography variant="overline" component="p" color="primary" sx={{ mb: 1.5 }}>
        Error 404
      </Typography>
      <Typography variant="h2" component="h1" sx={{ mb: 2 }}>
        This page doesn't exist
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Check the address, or go back to the home page.
      </Typography>
      <Button component={RouterLink} to={ROUTES.HOME} variant="contained" size="large">
        Go to home page
      </Button>
    </Container>
  )
}

export default NotFoundPage
