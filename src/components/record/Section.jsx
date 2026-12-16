import Alert from '@mui/material/Alert'
import PageLoader from '../common/PageLoader.jsx'

/** A part of the record that is read when it is opened: what `children(data)` shows, once it is there. */
function Section({ query, children }) {
  if (query.data) return children(query.data)
  return query.error ? <Alert severity="error">{query.error.message}</Alert> : <PageLoader />
}

export default Section
