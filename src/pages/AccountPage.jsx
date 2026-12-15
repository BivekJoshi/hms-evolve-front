import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import ChangePasswordForm from '../form/ChangePasswordForm.jsx'
import ProfileForm from '../form/ProfileForm.jsx'
import { tokens } from '../theme/tokens.js'

function Section({ title, description, children }) {
  return (
    <Paper variant="outlined" component="section" sx={{ p: { xs: 2.5, md: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
      <Typography variant="h3" component="h2" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {description}
      </Typography>
      {children}
    </Paper>
  )
}

function AccountPage() {
  return (
    <Box sx={{ maxWidth: 620, mx: 'auto', display: 'grid', gap: 3 }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.25rem' } }}>
        Your account
      </Typography>
      <Section title="Profile" description="The name your colleagues see, and how to reach you.">
        <ProfileForm />
      </Section>
      <Section title="Password" description="Changing it signs you out on your other devices.">
        <ChangePasswordForm />
      </Section>
    </Box>
  )
}

export default AccountPage
