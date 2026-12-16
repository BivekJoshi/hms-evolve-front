import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined'
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined'
import RadioButtonUncheckedOutlined from '@mui/icons-material/RadioButtonUncheckedOutlined'
import Columns from '../../components/common/Columns.jsx'
import Figures from '../../components/common/Figures.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import WebAddress from '../../components/website/WebAddress.jsx'
import { ROUTES } from '../../constants/routes.js'
import { PUBLISHED, SETUP_STEPS } from '../../constants/website.js'
import { usePublishWebsite, useWebsiteOverview } from '../../hooks/useWebsite.js'
import { tokens } from '../../theme/tokens.js'

function Step({ step: { key, isDone } }) {
  const { label, text, to } = SETUP_STEPS[key]
  const Icon = isDone ? CheckCircleOutlined : RadioButtonUncheckedOutlined
  return (
    <Box
      component="li"
      sx={{ '& + &': { borderTop: `1px solid ${tokens.lineSoft}` } }}
    >
      <Box component={RouterLink} to={to} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1.75, color: 'text.primary', textDecoration: 'none', '&:hover': { bgcolor: tokens.wash }, '&:focus-visible': { outline: `3px solid ${tokens.amber}`, outlineOffset: -3 } }}>
        <Icon titleAccess={isDone ? 'Done' : 'To do'} sx={{ color: isDone ? 'success.main' : 'text.disabled' }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
          <Typography variant="body2" color="textSecondary">{text}</Typography>
        </Box>
        <ArrowForwardOutlined fontSize="small" sx={{ ml: 'auto', color: 'text.secondary' }} />
      </Box>
    </Box>
  )
}

/** Where the hospital's web page stands: what is ready, what is missing, and whether people can see it. */
function WebsitePage() {
  const { data, isPending, error } = useWebsiteOverview()
  const publish = usePublishWebsite()
  if (isPending) return <PageLoader />
  if (error && !data) return <Alert severity="error">{error.message}</Alert>

  const { slug, isPublished, steps, counts, takesMessages } = data
  const left = steps.filter((step) => !step.isDone).length

  return (
    <Box>
      <PageHeader
        title="Your web page"
        status={<StatusChip status={String(isPublished)} meta={PUBLISHED} />}
        description={isPublished ? 'Everyone can see your page. Changes to the front page show as soon as you save them; pages you wrote show once you publish them.' : 'Your hospital’s own page for patients. Until you publish it, visitors see only your name and logo, and where staff sign in.'}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button variant="outlined" size="large" href={ROUTES.WEBSITE_PREVIEW} target="_blank">Preview</Button>
            <Button variant={isPublished ? 'outlined' : 'contained'} color={isPublished ? 'inherit' : 'primary'} size="large" loading={publish.isPending} onClick={() => publish.mutate(!isPublished)}>{isPublished ? 'Take offline' : 'Publish'}</Button>
          </Box>
        }
      />
      {publish.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={publish.reset}>{publish.error.message}</Alert>}
      <Columns
        sideWidth="minmax(340px, 0.5fr)"
        side={
          <>
            <Panel title="Address" note="Print it on your cards, your tickets and at the door.">
              <WebAddress slug={slug} />
              <Typography variant="body2" sx={{ mt: 1.5 }}><Link component={RouterLink} to={ROUTES.WEBSITE_FRONT}>Change the address</Link></Typography>
            </Panel>
          </>
        }
      >
        <Figures
          items={[
            { label: 'Pages', value: `${counts.livePages} of ${counts.pages}`, note: 'published', to: ROUTES.WEBSITE_PAGES },
            { label: 'News', value: counts.posts, note: 'published', to: ROUTES.WEBSITE_POSTS },
            { label: 'Questions', value: counts.faqs, note: 'answered on the page', to: ROUTES.WEBSITE_FAQS },
            ...(takesMessages || counts.messages > 0 ? [{ label: 'Messages', value: counts.messages, note: 'waiting for an answer', to: ROUTES.WEBSITE_MESSAGES }] : []),
          ]}
        />
        <Panel title={left > 0 ? `${left} ${left === 1 ? 'thing' : 'things'} left to do` : 'Everything is ready'} note={isPublished || left === 0 ? null : 'You can publish before all of them are done.'} flush>
          <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>{steps.map((step) => <Step key={step.key} step={step} />)}</Box>
        </Panel>
      </Columns>
    </Box>
  )
}

export default WebsitePage
