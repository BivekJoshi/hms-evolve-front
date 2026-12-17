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
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import WebAddress from '../../components/website/WebAddress.jsx'
import { HAS_ADDRESS, USES_ADDRESSES } from '../../config/env.js'
import { ROUTES } from '../../constants/routes.js'
import { ONLINE, SETUP_STEPS, SHOWN_OFFLINE } from '../../constants/website.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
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
        <Icon titleAccess={isDone ? 'Done' : 'Not yet'} sx={{ color: isDone ? 'success.main' : 'text.disabled' }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
          <Typography variant="body2" color="textSecondary">{text}</Typography>
        </Box>
        <ArrowForwardOutlined fontSize="small" sx={{ ml: 'auto', color: 'text.secondary' }} />
      </Box>
    </Box>
  )
}

/** Where the hospital's web page stands: whether people can see it, and what would make it better. Offline, the button to change that is above (layout/WebsiteLayout.jsx). */
function WebsitePage() {
  const { data, isPending, error } = useWebsiteOverview()
  const dialogs = useFormDialog({ takeOffline: usePublishWebsite() })
  if (isPending) return <PageLoader />
  if (error && !data) return <Alert severity="error">{error.message}</Alert>

  const { slug, steps, counts, takesMessages } = data
  const isOnline = HAS_ADDRESS && data.isPublished
  const left = steps.filter((step) => !step.isDone).length
  const drafts = counts.pages - counts.livePages

  return (
    <Box>
      <PageHeader
        title="Your web page"
        status={<StatusChip status={String(isOnline)} meta={ONLINE} />}
        description={isOnline ? 'Everyone can see your page. What you save on the front page shows at once; pages and sections you wrote show once you publish them.' : 'Your hospital’s own page for patients. You can work on it while it is offline.'}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button variant="outlined" size="large" href={ROUTES.WEBSITE_PREVIEW} target="_blank">Preview</Button>
            {isOnline && (
              <Button variant="outlined" color="inherit" size="large" onClick={() => dialogs.open('takeOffline', { title: 'Take your web page offline?', text: `${SHOWN_OFFLINE} Everything you wrote stays.`, fields: [], toPayload: () => ({ isPublished: false }), submitLabel: 'Take offline' })}>Take offline</Button>
            )}
          </Box>
        }
      />
      <Columns
        sideWidth="minmax(340px, 0.5fr)"
        side={HAS_ADDRESS && (
          <Panel title="Address" note="Print it on your cards, your tickets and at the door.">
            <WebAddress slug={slug} />
            {USES_ADDRESSES && <Typography variant="body2" sx={{ mt: 1.5 }}><Link component={RouterLink} to={ROUTES.WEBSITE_FRONT}>Change the address</Link></Typography>}
          </Panel>
        )}
      >
        <Figures
          items={[
            { label: 'Pages', value: counts.livePages, note: drafts > 0 ? `published, and ${drafts} ${drafts === 1 ? 'draft' : 'drafts'}` : 'published, besides the front page', to: ROUTES.WEBSITE_PAGES },
            { label: 'News', value: counts.posts, note: 'published', to: ROUTES.WEBSITE_POSTS },
            { label: 'Questions', value: counts.faqs, note: 'answered on the page', to: ROUTES.WEBSITE_FAQS },
            ...(takesMessages || counts.messages > 0 ? [{ label: 'Messages', value: counts.messages, note: 'waiting for an answer', to: ROUTES.WEBSITE_MESSAGES }] : []),
          ]}
        />
        <Panel title={left > 0 ? `${left} ${left === 1 ? 'thing' : 'things'} would make it better` : 'Everything is there'} note={left > 0 ? 'Your page is fine as it is. Do what suits your hospital.' : null} flush>
          <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>{steps.map((step) => <Step key={step.key} step={step} />)}</Box>
        </Panel>
      </Columns>
      <FormDialogs {...dialogs} />
    </Box>
  )
}

export default WebsitePage
