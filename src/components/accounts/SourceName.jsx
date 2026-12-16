import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { sourcePath, sourceTitle } from '../../constants/accounts.js'

/** Where a line of the books comes from, as a link to its own page when it has one. */
function SourceName({ row }) {
  const path = sourcePath(row)
  return (
    <>
      {path ? <Link component={RouterLink} to={path} sx={{ fontWeight: 600 }}>{sourceTitle(row)}</Link> : <Typography sx={{ fontWeight: 600 }}>{sourceTitle(row)}</Typography>}
      {row.about && <Typography variant="body2" color="textSecondary" sx={{ overflowWrap: 'anywhere' }}>{row.about}</Typography>}
    </>
  )
}

export default SourceName
