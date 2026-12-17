import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import AddOutlined from '@mui/icons-material/AddOutlined'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import LinkField from '../../components/website/LinkField.jsx'
import MoveButtons from '../../components/website/MoveButtons.jsx'
import SaveBar from '../../components/website/SaveBar.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { ROUTES } from '../../constants/routes.js'
import { NETWORKS } from '../../constants/website.js'
import { menusOf } from '../../helper/site.js'
import { useDraft } from '../../hooks/useDraft.js'
import { useSaveLinks, useWebsitePreview, useWebsiteToEdit } from '../../hooks/useWebsite.js'
import { usePages } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'

const MOST = 8
const LONGEST = 60 // letters on a link, as the backend takes them (utils/siteLinks.js)
const SOCIAL_FIELDS = NETWORKS.map(({ name, label, example }) => ({ name, label, hint: example, maxLength: 300 }))

let added = 0
const newKey = () => `new-${(added += 1)}`
const keyedMenu = (menu) => menu && menu.map((link, index) => ({ key: `${index}`, ...link }))
const toForm = ({ headerMenu, footerMenu, socialLinks }) => ({
  headerMenu: keyedMenu(headerMenu),
  footerMenu: keyedMenu(footerMenu),
  socialLinks: Object.fromEntries(NETWORKS.map(({ name }) => [name, socialLinks[name] ?? ''])),
})

/** The menu the page has made by itself, as a start for one's own. */
const ownMenu = (links, pages) =>
  links.slice(0, MOST).flatMap(({ label, href }) => {
    const page = pages.find(({ slug }) => href === `/page/${slug}`)
    const to = page ? `page:${page.id}` : href.replace(/^\//, '')
    return to.startsWith('page/') ? [] : [{ key: newKey(), label: label.slice(0, LONGEST), to }]
  })

/** A menu of the hospital's own, or null: then the page makes it of what there is. `start` gives the links of a new one. */
function MenuPanel({ title, menu, start, onChange }) {
  return (
    <Panel title={title} note={menu ? 'A link to a page that isn’t published, or to a part of the front page with nothing in it, is left out until it is there.' : 'Made by the page itself: its parts, your pages and the news, as they come and go.'}>
      <FormControlLabel control={<Switch checked={Boolean(menu)} onChange={({ target }) => onChange(target.checked ? start() : null)} />} label="I choose the links myself" />
      {menu && (
        <Box sx={{ display: 'grid', gap: 2, mt: 2 }}>
          {menu.map((link, index) => (
            <Box key={link.key} sx={{ display: 'flex', flexWrap: { xs: 'wrap', sm: 'nowrap' }, alignItems: 'center', gap: 1, pb: 2, borderBottom: `1px solid ${tokens.lineSoft}` }}>
              <Box sx={{ flex: '1 1 300px', minWidth: 0 }}><LinkField value={link} onChange={(next) => onChange(menu.map((other, at) => (at === index ? { ...next, key: link.key } : other)))} /></Box>
              <Box sx={{ display: 'flex', flexShrink: 0, ml: 'auto' }}><MoveButtons rows={menu} index={index} name={link.label || `link ${index + 1}`} onChange={onChange} /></Box>
            </Box>
          ))}
          {menu.length < MOST && <Button startIcon={<AddOutlined />} onClick={() => onChange([...menu, { key: newKey(), label: '', to: '' }])} sx={{ justifySelf: 'start' }}>Add a link</Button>}
        </Box>
      )}
    </Panel>
  )
}

function Editor({ website }) {
  const { values, hasChanges, change, reset } = useDraft(website, toForm)
  const save = useSaveLinks()
  const { data: site } = useWebsitePreview()
  const { data: listed } = usePages()
  /** A menu of one's own starts with the one that is saved, or else with the links the page has made by itself. */
  const startOf = (place) => () => toForm(website)[`${place}Menu`] ?? (site && listed ? ownMenu(menusOf(site.page)[place], listed.pages) : [])
  const set = (name, value) => {
    save.reset()
    change(name, value)
  }
  const submit = (event) => {
    event.preventDefault()
    save.mutate(values, { onSuccess: (answer) => reset(answer.website) })
  }

  return (
    <Box component="form" noValidate onSubmit={submit}>
      <PageHeader title="Menu and links" description="What stands at the top and at the foot of every page, and where else people find you." action={<Button variant="outlined" size="large" href={ROUTES.WEBSITE_PREVIEW} target="_blank">Preview</Button>} />
      <Columns
        sideWidth="minmax(320px, 0.5fr)"
        side={
          <Panel title="Elsewhere" note="At the foot of the page. Copy the address from your own page there.">
            <Box sx={{ pt: 1, '& > div': { gridTemplateColumns: 'minmax(0, 1fr)' } }}><FormFieldGrid fields={SOCIAL_FIELDS} values={values.socialLinks} onChange={(name, value) => set('socialLinks', { ...values.socialLinks, [name]: value })} disabled={save.isPending} /></Box>
          </Panel>
        }
      >
        <MenuPanel title="At the top" menu={values.headerMenu} start={startOf('header')} onChange={(menu) => set('headerMenu', menu)} />
        <MenuPanel title="At the foot" menu={values.footerMenu} start={startOf('footer')} onChange={(menu) => set('footerMenu', menu)} />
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

/** The two menus of the web page, and the hospital's pages on other networks. */
function WebsiteLinksPage() {
  const { data, isPending, error } = useWebsiteToEdit()
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return <Editor website={data} />
}

export default WebsiteLinksPage
