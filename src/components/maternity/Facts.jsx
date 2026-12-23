import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** `[label, value]` pairs beside each other. Empty ones are left out; a 0 is not empty. */
function Facts({ facts }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))', gap: 1.5 }}>
      {facts.filter(([, value]) => value || value === 0).map(([label, value]) => (
        <Box key={label}>
          <Typography component="dt" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{label}</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography>
        </Box>
      ))}
    </Box>
  )
}

export default Facts
