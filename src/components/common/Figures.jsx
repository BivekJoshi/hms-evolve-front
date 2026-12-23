import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/** One number of a strip. With `to` it opens the list behind it. `value` is undefined while it loads. `was` says how it stood before. */
export function Figure({ label, value, was, note, to }) {
  return (
    <Box
      {...(to && { component: RouterLink, to })}
      sx={{
        flex: { xs: '1 1 140px', sm: '1 1 190px' }, // two to a row on a phone
        minWidth: 0,
        px: { xs: 2, sm: 2.5 },
        py: { xs: 1.5, sm: 2 },
        bgcolor: tokens.surface,
        color: 'text.primary',
        textDecoration: 'none',
        ...(to && {
          transition: 'background-color 120ms ease',
          '&:hover': { bgcolor: tokens.wash },
          '&:hover .hms-figure-label': { color: 'primary.main' },
          '&:focus-visible': { outline: `3px solid ${tokens.amber}`, outlineOffset: -3 },
        }),
      }}
    >
      <Typography className="hms-figure-label" variant="body2" color="textSecondary" sx={{ fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography component="p" sx={{ mt: 0.25, fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
        {value ?? <Skeleton width={72} />}
      </Typography>
      {[was, note].filter(Boolean).map((text) => <Typography key={text} variant="body2" color="textSecondary">{text[0].toUpperCase() + text.slice(1)}</Typography>)}
    </Box>
  )
}

/**
 * The main numbers of a page in one strip, hairlines between them. They wrap, and
 * the last row fills its width. Give `items` (`[{ label, value, was?, note?, to? }]`), or
 * children that each read their own.
 */
function Figures({ items = [], children }) {
  return (
    <Paper variant="outlined" sx={{ display: 'flex', flexWrap: 'wrap', gap: '1px', overflow: 'hidden', borderColor: tokens.line, bgcolor: tokens.line, '&:empty': { display: 'none' } }}>
      {items.map((item) => (
        <Figure key={item.label} {...item} />
      ))}
      {children}
    </Paper>
  )
}

export default Figures
