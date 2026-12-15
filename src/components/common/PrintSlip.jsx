import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/** A slip for the patient: a ticket or a receipt. Sized for an 80 mm receipt printer; it prints on ordinary paper as well. */
export function PrintSlip({ label, heading, children }) {
  return (
    <Paper
      variant="outlined"
      component="article"
      aria-label={label}
      sx={{
        p: 2.5,
        width: '100%',
        maxWidth: 340,
        borderColor: tokens.line,
        borderRadius: 3,
        '@media print': { border: 0, p: 0, maxWidth: '72mm', mx: 'auto' },
      }}
    >
      <Box sx={{ textAlign: 'center', pb: 2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{heading}</Typography>
        <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>{label}</Typography>
      </Box>
      {children}
    </Paper>
  )
}

/** A part of a slip, with a dashed line above it. */
export function SlipSection({ children, sx }) {
  return <Box sx={{ borderTop: `1px dashed ${tokens.line}`, py: 1.5, ...sx }}>{children}</Box>
}

/** Rows of "label … value". */
export function SlipRows({ rows }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gap: 0.75 }}>
      {rows.filter(Boolean).map(([label, value, strong]) => (
        <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography component="dt" sx={{ fontSize: strong ? '1rem' : '0.8rem', color: strong ? 'text.primary' : 'text.secondary', fontWeight: strong ? 700 : 400 }}>
            {label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, fontSize: strong ? '1.1rem' : '0.9rem', fontWeight: strong ? 700 : 600, textAlign: 'right', overflowWrap: 'anywhere' }}>
            {value}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}
