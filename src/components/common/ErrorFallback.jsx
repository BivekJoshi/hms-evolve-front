import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ROUTES } from '../../constants/routes.js'
import { fonts, tokens } from '../../theme/tokens.js'

// The error as text for the developer panel. Chrome's stack starts with the
// message and Firefox's does not, so add it only when it is missing.
function describeError(error) {
  if (error instanceof Error) {
    const stack = error.stack ?? ''
    return stack.includes(error.message) ? stack : `${error.message}\n${stack}`
  }
  if (typeof error === 'string') return error
  try {
    return JSON.stringify(error, null, 2)
  } catch {
    return String(error)
  }
}

/**
 * What a crashed screen shows. Its buttons do a full page load, not a router
 * navigation: that throws away whatever state broke, and it works for the
 * app-wide boundary, which sits outside the router.
 * `fullScreen` centres it in the viewport, for when no layout is left around it.
 */
function ErrorFallback({ error, fullScreen = false }) {
  const details = import.meta.env.DEV && error != null ? describeError(error) : null

  return (
    <Box sx={fullScreen ? { minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 } : undefined}>
      <Container maxWidth="sm" sx={{ py: fullScreen ? 6 : { xs: 8, md: 12 }, textAlign: 'center' }}>
        <Typography variant="overline" component="p" color="primary" sx={{ mb: 1.5 }}>
          Error
        </Typography>
        <Typography variant="h2" component="h1" sx={{ mb: 2 }}>
          Something went wrong
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          This page ran into a problem and could not load. Try again, or go back to the home page.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'center' }}>
          <Button variant="contained" size="large" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button variant="outlined" size="large" href={ROUTES.HOME}>
            Go to home page
          </Button>
        </Stack>

        {details && (
          <Box sx={{ mt: 6, textAlign: 'left' }}>
            <Typography variant="overline" component="p" color="text.secondary" sx={{ mb: 1 }}>
              Details · development only
            </Typography>
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 2,
                maxHeight: 260,
                overflow: 'auto',
                fontFamily: fonts.mono,
                fontSize: '0.8rem',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                color: tokens.ink,
                bgcolor: tokens.surface,
                border: `1px solid ${tokens.line}`,
                borderRadius: '8px',
              }}
            >
              {details}
            </Box>
          </Box>
        )}
      </Container>
    </Box>
  )
}

export default ErrorFallback
