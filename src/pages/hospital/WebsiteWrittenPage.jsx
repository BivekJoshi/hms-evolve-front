import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import UnsavedGuard from '../../components/common/UnsavedGuard.jsx'
import SectionEditor from '../../components/website/SectionEditor.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { previewPath, ROUTES } from '../../constants/routes.js'
import { keyed, PAGE_STATUS, pageStatus } from '../../constants/siteSections.js'
import { useDraft } from '../../hooks/useDraft.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { usePage, usePublishPage, useRemovePage, useRestorePage, useSavePage, useUnpublishPage } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'
import { formatDateTime } from '../../utils/format.js'

const TITLE_FIELDS = [
  { name: 'title', label: 'Title', required: true, full: true, maxLength: 150 },
  { name: 'summary', label: 'Line under the title', full: true, maxLength: 300, hint: 'Also what search engines show' },
]

/** The sections of the front page are kept like a page of their own, but the front page goes on without them. */
const WORDS = {
  page: { off: 'Visitors can’t open it then. Your draft stays.', takeOff: 'Take it off the web page', draft: 'Only you can see this page.', remove: 'Delete this page', lost: 'The page and its earlier versions can’t be brought back.' },
  home: { off: 'The front page goes on without these sections. Your draft stays.', takeOff: 'Take them off the front page', draft: 'Only you can see these sections. The front page goes on without them.', remove: 'Delete these sections', lost: 'They and their earlier versions can’t be brought back.' },
}

const toForm = ({ title, slug, summary, sections }) => ({ title, slug, summary: summary ?? '', sections: keyed(sections) })

/** Earlier published versions. One taken back becomes the draft; visitors see it once it is published. */
function Versions({ versions, hasUnsaved, restore, onRestore }) {
  const earlier = versions.slice(1) // the first is the one that is out, or was last
  if (earlier.length === 0) return null
  return (
    <Panel title="Earlier versions" note={hasUnsaved ? 'Save your draft first to take one back.' : 'One taken back becomes your draft.'} flush>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, maxHeight: 300, overflowY: 'auto' }}>
        {earlier.map(({ id, createdAt }) => (
          <Box key={id} component="li" sx={{ display: 'flex', alignItems: 'center', px: 2.5, py: 0.75, borderTop: `1px solid ${tokens.lineSoft}` }}>
            <Typography variant="body2">{formatDateTime(createdAt)}</Typography>
            <Button size="small" color="inherit" aria-label={`Take back the version of ${formatDateTime(createdAt)}`} disabled={hasUnsaved || restore.isPending} onClick={() => onRestore(id)} sx={{ ml: 'auto' }}>Take back</Button>
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

/** Sentences about the page as it was last saved, such as what is missing. */
function Remarks({ title, note, items }) {
  if (items.length === 0) return null
  return (
    <Panel title={title} note={note}>
      <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'grid', gap: 0.75 }}>{items.map((item) => <Typography key={item} component="li" variant="body2" sx={{ overflowWrap: 'anywhere' }}>{item}</Typography>)}</Box>
    </Panel>
  )
}

function Editor({ page }) {
  const { values, hasChanges, change, reset } = useDraft(page, toForm)
  const [message, setMessage] = useState('')
  const [isGone, setIsGone] = useState(false)
  const save = useSavePage()
  const publish = usePublishPage()
  const unpublish = useUnpublishPage()
  const restore = useRestorePage()
  const dialogs = useFormDialog({ remove: useRemovePage(), restore })
  const { id, isHome, isPublished, gaps, hints } = page
  const words = WORDS[isHome ? 'home' : 'page']
  const failed = [save, publish, unpublish, restore].find((mutation) => mutation.isError)
  const isBusy = save.isPending || publish.isPending

  const set = (name, value) => {
    failed?.reset()
    change(name, value)
  }
  const done = (answer) => {
    reset(answer.page)
    setMessage(answer.message)
  }
  const saveDraft = (onSuccess = done, anyway) => save.mutate({ id, ...values, updatedAt: page.updatedAt, anyway }, { onSuccess })
  /** What was just written is what they mean to publish. */
  const publishNow = () => {
    publish.reset()
    const send = () => publish.mutate(id, { onSuccess: done })
    if (!hasChanges) send()
    else saveDraft((answer) => {
      reset(answer.page)
      send()
    })
  }
  /** What visitors see is kept as a version; a draft they haven't seen is not. */
  const takeBack = (versionId) => {
    if (isPublished && !page.hasChanges) return restore.mutate({ id, versionId }, { onSuccess: done })
    dialogs.open('restore', {
      title: 'Replace your draft?',
      text: 'It has changes that were never published. The earlier version takes its place, and they can’t be brought back.',
      fields: [],
      toPayload: () => ({ id, versionId }),
      submitLabel: 'Replace my draft',
      onSaved: (answer) => reset(answer.page),
    })
  }
  const askRemove = () =>
    dialogs.open('remove', {
      title: `Delete ${isHome ? 'these sections' : `“${page.title}”`}?`,
      text: words.lost,
      fields: [],
      toPayload: () => ({ id }),
      submitLabel: 'Delete',
      onSaved: () => setIsGone(true),
    })

  if (isGone) return <Navigate to={ROUTES.WEBSITE_PAGES} replace />

  return (
    <Box component="form" noValidate onSubmit={(event) => { event.preventDefault(); saveDraft() }}>
      <PageHeader
        title={page.title}
        status={<StatusChip status={pageStatus(page)} meta={PAGE_STATUS} />}
        description={isHome ? 'Sections of your front page, to change as you like. They stand after “About”, before the news.' : undefined}
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button variant="outlined" size="large" href={previewPath(isHome ? '' : `/page/${page.slug}`)} target="_blank" disabled={hasChanges}>Preview</Button>
            {hasChanges && <Button color="inherit" size="large" disabled={isBusy} onClick={() => { failed?.reset(); reset() }}>Undo</Button>}
            <Button type="submit" variant="outlined" size="large" disabled={!hasChanges || isBusy} loading={save.isPending}>Save draft</Button>
            <Button variant="contained" size="large" loading={publish.isPending} disabled={isBusy || (!hasChanges && (gaps.length > 0 || (isPublished && !page.hasChanges)))} onClick={publishNow}>Publish</Button>
          </Box>
        }
      />
      {failed && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={failed.reset} action={save.error?.code === 'CHANGED' ? <Button color="inherit" size="small" onClick={() => saveDraft(done, ['CHANGED'])}>Save mine anyway</Button> : undefined}>
          {failed.error.message}
        </Alert>
      )}
      <Columns
        sideWidth="minmax(320px, 0.42fr)"
        side={
          <>
            <Remarks title="Before you publish" note={hasChanges ? 'As of your last save.' : null} items={gaps} />
            <Remarks title="Worth a look" note={hasChanges ? 'As of your last save.' : null} items={hints} />
            {!isHome && (
              <Panel title="Title and address">
                <Box sx={{ display: 'grid', gap: 2.5, pt: 1 }}>
                  <FormFieldGrid fields={TITLE_FIELDS} values={values} onChange={set} />
                  <TextField
                    label="Address"
                    value={values.slug}
                    onChange={({ target }) => set('slug', target.value.toLowerCase().replace(/\s+/g, '-'))}
                    helperText={isPublished && values.slug !== page.slug ? 'Changes as soon as you save, also for visitors: links from other websites will stop working.' : 'Small letters, digits and dashes'}
                    slotProps={{ htmlInput: { maxLength: 70, autoCapitalize: 'none', spellCheck: false }, input: { startAdornment: <InputAdornment position="start">/page/</InputAdornment> } }}
                  />
                </Box>
              </Panel>
            )}
            <Versions versions={page.versions} hasUnsaved={hasChanges} restore={restore} onRestore={takeBack} />
            <Panel title={isPublished ? 'Take it off' : 'Delete'} note={isPublished ? words.off : words.draft}>
              {isPublished ? (
                <Button variant="outlined" color="inherit" loading={unpublish.isPending} onClick={() => unpublish.mutate(id, { onSuccess: ({ message: said }) => setMessage(said) })}>{words.takeOff}</Button>
              ) : (
                <Button color="error" onClick={askRemove} sx={{ ml: -1 }}>{words.remove}</Button>
              )}
            </Panel>
          </>
        }
      >
        <SectionEditor sections={values.sections} isHome={isHome} onChange={(sections) => set('sections', sections)} />
      </Columns>
      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
      <FormDialogs {...dialogs} />
      <UnsavedGuard hasChanges={hasChanges} />
    </Box>
  )
}

/** One page of the hospital's: its sections, its title and address, and whether visitors see it. */
function WebsiteWrittenPage() {
  const { pageId } = useParams()
  const { data, isPending, error } = usePage(pageId)
  if (isPending) return <PageLoader />
  if (error && !data) return <Alert severity="error">{error.message}</Alert>
  return <Editor key={pageId} page={data} />
}

export default WebsiteWrittenPage
