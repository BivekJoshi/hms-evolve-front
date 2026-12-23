import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { tokens } from '../../theme/tokens.js'

function Row({ to, before, mark, name, text, end }) {
  return (
    <Box component="li" sx={{ borderTop: `1px solid ${tokens.lineSoft}` }}>
      <Box
        component={RouterLink}
        to={to}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.75,
          px: { xs: 2, md: 2.5 },
          py: 1.125,
          color: 'inherit',
          textDecoration: 'none',
          '&:hover': { bgcolor: tokens.wash },
          '&:hover .hms-row-name': { color: 'primary.main' },
          '&:focus-visible': { outline: `3px solid ${tokens.amber}`, outlineOffset: -3 },
        }}
      >
        {before}
        {mark && (
          <Box
            sx={{
              minWidth: 34,
              height: 34,
              px: 0.75,
              flexShrink: 0,
              display: 'grid',
              placeItems: 'center',
              borderRadius: '8px',
              bgcolor: tokens.wardTint,
              color: 'primary.main',
              fontSize: '0.9375rem',
              fontWeight: 600,
            }}
          >
            {mark}
          </Box>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography className="hms-row-name" noWrap sx={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.45 }}>
            {name}
          </Typography>
          <Typography noWrap color="textSecondary" sx={{ fontSize: '0.8125rem', lineHeight: 1.45 }}>
            {text}
          </Typography>
        </Box>
        <Box sx={{ flexShrink: 0, color: 'text.secondary', fontSize: '0.8125rem' }}>{end}</Box>
      </Box>
    </Box>
  )
}

/**
 * The first few of a list, each a link to its page, and a way to the whole of it.
 * `query` answers with a page (`{ rows, total }`); `toRow(row)` gives `{ to, name,
 * text, mark?, end? }`, or instead of `mark` something of its own look as `before`.
 */
function QueuePanel({ title, query, toRow, to, empty, show = 6 }) {
  const { data, isPending, error } = query
  const rows = data?.rows.slice(0, show) ?? []
  const more = (data?.total ?? 0) - rows.length

  return (
    <Panel
      flush
      title={title}
      action={
        <Button size="small" component={RouterLink} to={to} aria-label={`Open ${title}`}>
          {more > 0 ? `See all ${data.total}` : 'Open list'}
        </Button>
      }
    >
      {isPending && (
        <Box role="status" aria-label="Loading" sx={{ px: 2.5, pb: 2 }}>
          <Skeleton height={44} />
          <Skeleton height={44} />
          <Skeleton height={44} />
        </Box>
      )}
      {error && <Alert severity="error" sx={{ m: 2, mt: 0 }}>{error.message}</Alert>}
      {data && rows.length === 0 && (
        <Typography color="textSecondary" sx={{ px: { xs: 2, md: 2.5 }, py: 2.5, borderTop: `1px solid ${tokens.lineSoft}`, fontSize: '0.875rem' }}>
          {empty}
        </Typography>
      )}
      {rows.length > 0 && (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {rows.map((row) => (
            <Row key={row.id} {...toRow(row)} />
          ))}
        </Box>
      )}
    </Panel>
  )
}

export default QueuePanel
