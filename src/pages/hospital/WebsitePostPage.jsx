import { useState } from 'react'
import { Navigate, useLocation, useNavigationType, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import LibraryField from '../../components/website/LibraryField.jsx'
import SaveBar from '../../components/website/SaveBar.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { previewPath, websitePostPath } from '../../constants/routes.js'
import { POST_STATUS } from '../../constants/siteSections.js'
import { POST_KINDS } from '../../constants/website.js'
import { useDraft } from '../../hooks/useDraft.js'
import { usePost, useSavePost } from '../../hooks/useWebsiteContent.js'
import { tokens } from '../../theme/tokens.js'
import { formatDateTime } from '../../utils/format.js'
import { toLocalInput, toMoment } from '../../utils/hospitalTime.js'

const FIELDS = [
  { name: 'title', label: 'Title', required: true, full: true, maxLength: 150 },
  { name: 'summary', label: 'In short', full: true, multiline: true, minRows: 2, maxLength: 300, hint: 'One or two sentences, shown in the list' },
  { name: 'body', label: 'Text', required: true, type: 'rich', full: true, minRows: 12, maxLength: 20000, hint: 'An empty line starts a new paragraph.' },
]
const SHOW = { NO: 'Not yet', NOW: 'Now', LATER: 'On a day' }
const EMPTY = { kind: 'NEWS', title: '', summary: null, body: '', pictureId: null, publishedAt: null, state: 'DRAFT' }

const toForm = ({ kind, title, summary, body, pictureId, publishedAt, state }) => ({
  kind,
  title,
  summary: summary ?? '',
  body,
  pictureId,
  show: { DRAFT: 'NO', WAITING: 'LATER', PUBLISHED: 'NOW' }[state],
  day: state === 'WAITING' ? toLocalInput(publishedAt) : '',
})

function Editor({ post }) {
  const { values, hasChanges, change, reset } = useDraft(post, toForm)
  const [made, setMade] = useState(null) // the answer to saving a new one, which then has an address of its own
  const { state } = useLocation()
  const isBack = useNavigationType() === 'POP' // also when the page is loaded again
  const [notice, setNotice] = useState((!isBack && state?.notice) || '')
  const save = useSavePost()
  const isOut = post.state === 'PUBLISHED'
  const set = (name, value) => {
    save.reset()
    change(name, value)
  }
  const send = (anyway) => {
    const { day, ...rest } = values
    const payload = { id: post.id, ...rest, publishedAt: values.show === 'LATER' && day ? toMoment(day) : null, updatedAt: post.updatedAt, anyway }
    save.mutate(payload, { onSuccess: (answer) => (post.id ? reset(answer.post) : setMade(answer)) })
  }
  const submit = (event) => {
    event.preventDefault()
    send()
  }

  // Not from the mutation: the guard in the save bar would still see unsaved changes and stop it.
  if (made) return <Navigate to={websitePostPath(made.post.id)} replace state={{ notice: made.message }} />

  return (
    <Box component="form" noValidate onSubmit={submit}>
      <PageHeader
        title={post.id ? post.title : 'Write news'}
        status={post.id && <StatusChip status={post.state} meta={POST_STATUS} />}
        description={isOut ? `Out since ${formatDateTime(post.publishedAt)}. Changes show as soon as you save them.` : undefined}
        action={post.id && <Button variant="outlined" size="large" href={previewPath(`/news/${post.slug}`)} target="_blank" disabled={hasChanges}>Preview</Button>}
      />
      <Columns
        sideWidth="minmax(320px, 0.42fr)"
        side={
          <>
            <Panel title="When visitors see it">
              <ToggleButtonGroup exclusive fullWidth value={values.show} onChange={(event, show) => show && set('show', show)} aria-label="When visitors see it">
                {Object.entries(SHOW).map(([show, label]) => <ToggleButton key={show} value={show} sx={{ textTransform: 'none' }}>{label}</ToggleButton>)}
              </ToggleButtonGroup>
              {values.show === 'LATER' && <TextField label="Comes out" type="datetime-local" required value={values.day} onChange={({ target }) => set('day', target.value)} fullWidth sx={{ mt: 2.5 }} slotProps={{ inputLabel: { shrink: true } }} />}
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>{{ NO: 'Only you see it, in the preview.', NOW: isOut ? 'It keeps the day it came out.' : 'As soon as you save it.', LATER: 'It comes out by itself then.' }[values.show]}</Typography>
            </Panel>
            <Panel title="Kind">
              <Box sx={{ display: 'grid', gap: 1 }} role="radiogroup" aria-label="Kind">
                {Object.entries(POST_KINDS).map(([kind, { label, hint }]) => (
                  <Box key={kind} component="label" sx={{ display: 'flex', gap: 1.25, alignItems: 'baseline', cursor: 'pointer' }}>
                    <input type="radio" name="kind" value={kind} checked={values.kind === kind} onChange={() => set('kind', kind)} style={{ accentColor: tokens.ward }} />
                    <span><b>{label}</b><Typography component="span" variant="body2" color="textSecondary" sx={{ display: 'block' }}>{hint}</Typography></span>
                  </Box>
                ))}
              </Box>
            </Panel>
            <Panel title="Picture" note="Above the text, and in the list.">
              <LibraryField label="No picture" kind="picture" value={values.pictureId} onChange={(id) => set('pictureId', id)} />
            </Panel>
          </>
        }
      >
        <Panel title="What it says"><Box sx={{ pt: 1 }}><FormFieldGrid fields={FIELDS} values={values} onChange={set} disabled={save.isPending} /></Box></Panel>
      </Columns>
      <SaveBar
        hasChanges={hasChanges}
        save={save}
        onUndo={() => {
          save.reset()
          reset()
        }}
        onAnyway={() => send(['CHANGED'])}
        label={values.show === 'NOW' && !isOut ? 'Save and publish' : 'Save'}
      />
      <Snackbar open={Boolean(notice)} autoHideDuration={4000} onClose={() => setNotice('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={() => setNotice('')}>{notice}</Alert>
      </Snackbar>
    </Box>
  )
}

/** One piece of news, or with no id a new one. */
function WebsitePostPage() {
  const { postId } = useParams()
  const { data, isPending, error } = usePost(postId)
  if (!postId) return <Editor key="new" post={EMPTY} />
  if (isPending) return <PageLoader />
  if (error && !data) return <Alert severity="error">{error.message}</Alert>
  return <Editor key={postId} post={data} />
}

export default WebsitePostPage
