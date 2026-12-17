import { useEffect } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import CoverPanel from '../../components/website/CoverPanel.jsx'
import SaveBar from '../../components/website/SaveBar.jsx'
import { AddressPanel, ContactPanel, MessagesPanel, SearchPanel, ShownPanel } from '../../components/website/WebsitePanels.jsx'
import { HAS_ADDRESS } from '../../config/env.js'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { ROUTES } from '../../constants/routes.js'
import { HEADLINE_FIELDS } from '../../constants/website.js'
import { useDraft } from '../../hooks/useDraft.js'
import { useSaveWebsite, useWebsiteOverview, useWebsiteToEdit } from '../../hooks/useWebsite.js'

/** What the one Save button saves: the picture is saved on the spot. */
const toForm = ({ slug, headline, intro, about, address, openingHours, emergencyPhone, email, searchText, showDepartments, showDoctors, isListed, takesMessages }) => ({
  slug,
  headline: headline ?? '',
  intro: intro ?? '',
  about: about ?? '',
  address: address ?? '',
  openingHours: openingHours ?? '',
  emergencyPhone: emergencyPhone ?? '',
  email: email ?? '',
  searchText: searchText ?? '',
  showDepartments,
  showDoctors,
  isListed,
  takesMessages,
})

function Editor({ website }) {
  const { values, hasChanges, change, reset } = useDraft(website, toForm)
  const { data: overview } = useWebsiteOverview()
  const isOnline = HAS_ADDRESS && (overview ?? website).isPublished // from where the line above it knows, so that both say the same
  const save = useSaveWebsite()
  const set = (name, value) => {
    save.reset()
    change(name, value)
  }
  const submit = (event) => {
    event.preventDefault()
    save.mutate(values, { onSuccess: (answer) => reset(answer.website) })
  }

  // Sent to one of its parts ("#shown"), which was not there yet when the browser looked for it.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <Box component="form" noValidate onSubmit={submit}>
      <PageHeader
        title="Front page"
        description={<>{isOnline ? 'What people see first at your address. Changes show as soon as you save them.' : 'What people will see first, once your web page is online.'} Sections such as “How a visit works” are under <Link component={RouterLink} to={ROUTES.WEBSITE_PAGES}>Pages</Link>.</>}
        action={<Button variant="outlined" size="large" href={ROUTES.WEBSITE_PREVIEW} target="_blank">Preview</Button>}
      />
      <Columns
        sideWidth="minmax(340px, 0.55fr)"
        side={
          <>
            {HAS_ADDRESS && <AddressPanel slug={values.slug} savedSlug={website.slug} onChange={set} />}
            <CoverPanel coverAt={website.coverAt} />
            <SearchPanel values={values} onChange={set} disabled={save.isPending} />
          </>
        }
      >
        <Panel title="What it says">
          <Box sx={{ pt: 1 }}><FormFieldGrid fields={HEADLINE_FIELDS} values={values} onChange={set} disabled={save.isPending} /></Box>
        </Panel>
        <ContactPanel values={values} onChange={set} disabled={save.isPending} />
        <MessagesPanel values={values} onChange={set} />
        <ShownPanel values={values} onChange={set} />
      </Columns>
      <SaveBar
        hasChanges={hasChanges}
        save={save}
        onUndo={() => {
          save.reset()
          reset()
        }}
      />
    </Box>
  )
}

/** The front of the hospital's web page: its address, words and picture, and what stands on it by itself. */
function WebsiteFrontPage() {
  const { data, isPending, error } = useWebsiteToEdit()
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return <Editor website={data} />
}

export default WebsiteFrontPage
