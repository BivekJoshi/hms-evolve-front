import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { telLink } from '../../helper/site.js'
import { useMutationOnce } from '../../hooks/useMutationOnce.js'
import { useSiteView } from '../../hooks/useSiteView.js'

const FIELDS = [
  { name: 'name', label: 'Your name', required: true, maxLength: 120 },
  { name: 'phone', label: 'Phone number', type: 'tel', required: true, maxLength: 50 },
  { name: 'email', label: 'Email', type: 'email', full: true, maxLength: 255, hint: 'If you would rather have the answer by email' },
  { name: 'text', label: 'Your message', required: true, full: true, multiline: true, minRows: 4, maxLength: 2000 },
]
const EMPTY = { name: '', phone: '', email: '', text: '', website: '' }

/** For visitors to write to the hospital. In the preview it is only looked at. */
function MessageForm({ urgentPhone, sx }) {
  const { source } = useSiteView()
  const [values, setValues] = useState(EMPTY)
  const send = useMutationOnce({ mutationFn: source.send ?? (() => Promise.reject(new Error('This is a preview: messages are sent from the page itself.'))) })

  const change = (name, value) => {
    send.reset()
    setValues((current) => ({ ...current, [name]: value }))
  }
  const submit = (event) => {
    event.preventDefault()
    send.mutate(values, { onSuccess: () => setValues(EMPTY) })
  }

  return (
    <Box component="form" noValidate onSubmit={submit} sx={sx}>
      <Typography variant="h3">Write to us</Typography>
      <Typography color="textSecondary" sx={{ mt: 0.5, mb: 2.5, maxWidth: 640 }}>
        For questions and appointments.{urgentPhone && <> If it can’t wait, call <Link href={telLink(urgentPhone)}>{urgentPhone}</Link>.</>}
      </Typography>
      <FormFieldGrid fields={FIELDS} values={values} onChange={change} disabled={send.isPending} />
      {/* People don't see this field. Programs that fill in every form do, and are told nothing. */}
      <Box component="label" aria-hidden sx={{ position: 'absolute', left: -9999 }}>
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={({ target }) => change('website', target.value)} />
      </Box>
      {send.isError && <Alert severity="error" sx={{ mt: 2 }}>{send.error.message}</Alert>}
      {send.isSuccess && <Alert severity="success" sx={{ mt: 2 }}>{send.data.message}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={send.isPending} sx={{ mt: 2.5 }}>Send message</Button>
    </Box>
  )
}

export default MessageForm
