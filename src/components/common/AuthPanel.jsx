import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** A signed-out form: what it is for, the form itself, and `footer`, the other ways to go from here. */
function AuthPanel({ title, text, footer, children }) {
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: '2rem', mb: 0.75 }}>
        {title}
      </Typography>
      {text && (
        <Typography color="textSecondary" sx={{ mb: 3 }}>
          {text}
        </Typography>
      )}
      {children}
      {footer && <Box sx={{ mt: 3, display: 'grid', gap: 1, fontSize: '0.875rem' }}>{footer}</Box>}
    </>
  )
}

export default AuthPanel
