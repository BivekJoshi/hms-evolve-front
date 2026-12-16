import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import { AddressPanel, ColorPanel, ContactPanel, ShownPanel } from '../../components/website/WebsitePanels.jsx'
import CoverPanel from '../../components/website/CoverPanel.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { HEADLINE_FIELDS, PUBLISHED } from '../../constants/website.js'
import { ROUTES } from '../../constants/routes.js'
import { usePublishWebsite, useSaveWebsite, useWebsite } from '../../hooks/useWebsite.js'
import { tokens } from '../../theme/tokens.js'

/** What the one Save button saves: the picture and publishing are done on the spot. */
const toForm = ({ slug, color, headline, intro, about, openingHours, emergencyPhone, email, showDepartments, showDoctors }) => ({
  slug,
  color,
  headline: headline ?? '',
  intro: intro ?? '',
  about: about ?? '',
  openingHours: openingHours ?? '',
  emergencyPhone: emergencyPhone ?? '',
  email: email ?? '',
  showDepartments,
  showDoctors,
})

function Editor({ website }) {
  const [values, setValues] = useState(() => toForm(website))
  const save = useSaveWebsite()
  const publish = usePublishWebsite()
  const hasChanges = JSON.stringify(values) !== JSON.stringify(toForm(website))
  const { isPublished } = website

  const change = (name, value) => {
    save.reset()
    setValues((current) => ({ ...current, [name]: value }))
  }
  const undo = () => {
    save.reset()
    setValues(toForm(website))
  }
  const submit = (event) => {
    event.preventDefault()
    save.mutate(values, { onSuccess: (answer) => setValues(toForm(answer.website)) })
  }

  return (
    <>
      <PageHeader
        title="Web page"
        status={<StatusChip status={String(isPublished)} meta={PUBLISHED} />}
        description={
          isPublished
            ? 'Everyone can see your page. Changes show as soon as you save them.'
            : 'Your hospital’s own page for patients. Until you publish it, visitors see only your name and logo, and where staff sign in.'
        }
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button variant="outlined" size="large" href={ROUTES.WEBSITE_PREVIEW} target="_blank">Preview</Button>
            <Button variant={isPublished ? 'outlined' : 'contained'} color={isPublished ? 'inherit' : 'primary'} size="large" disabled={hasChanges} loading={publish.isPending} onClick={() => publish.mutate(!isPublished)}>
              {isPublished ? 'Take offline' : 'Publish'}
            </Button>
          </Box>
        }
      />
      {publish.isError && <Alert severity="error" sx={{ mb: 2 }} onClose={publish.reset}>{publish.error.message}</Alert>}

      <Box component="form" noValidate onSubmit={submit}>
        <Columns
          sideWidth="minmax(340px, 0.55fr)"
          side={
            <>
              <AddressPanel slug={values.slug} savedSlug={website.slug} onChange={change} />
              <ColorPanel color={values.color} onChange={change} />
              <CoverPanel coverAt={website.coverAt} />
            </>
          }
        >
          <Panel title="What it says">
            <Box sx={{ pt: 1 }}><FormFieldGrid fields={HEADLINE_FIELDS} values={values} onChange={change} disabled={save.isPending} /></Box>
          </Panel>
          <ContactPanel values={values} onChange={change} disabled={save.isPending} />
          <ShownPanel values={values} onChange={change} />
        </Columns>

        {hasChanges && (
          <Paper elevation={0} role="status" sx={{ position: 'sticky', bottom: 16, zIndex: 2, mt: 2.5, p: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, border: `1px solid ${tokens.lineStrong}`, boxShadow: '0 12px 32px -12px rgba(20, 35, 43, 0.28)' }}>
            {save.isError && <Alert severity="error" sx={{ flex: '1 1 300px' }}>{save.error.message}</Alert>}
            {!save.isError && <Typography sx={{ flex: '1 1 200px', px: 1 }}>You have changes that are not saved.</Typography>}
            <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
              <Button color="inherit" disabled={save.isPending} onClick={undo}>Undo</Button>
              <Button type="submit" variant="contained" loading={save.isPending}>Save changes</Button>
            </Box>
          </Paper>
        )}
      </Box>
      <Snackbar open={save.isSuccess && !hasChanges} autoHideDuration={4000} onClose={save.reset} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={save.reset}>{save.data?.message}</Alert>
      </Snackbar>
      <UnsavedGuard hasChanges={hasChanges} />
    </>
  )
}

/** The hospital's own web page: its address, words, look and picture, and whether people can see it. */
function WebsitePage() {
  const { data, isPending, error } = useWebsite()
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return <Editor website={data} />
}

export default WebsitePage
