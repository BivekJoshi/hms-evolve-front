import Box from '@mui/material/Box'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5, alignContent: 'start', minWidth: 0 }

/**
 * A page's cards across its whole width: `children` in the main column, `side` beside
 * it. `sideWidth` is any grid size; "minmax(0, 1fr)" makes two equal halves. Without a
 * `side` the main column takes it all. On a smaller screen they stack, the side below,
 * or above with `sideFirst`.
 */
function Columns({ children, side, sideWidth = '380px', sideFirst = false }) {
  return (
    <Box sx={{ ...stack, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: side ? `minmax(0, 1fr) ${sideWidth}` : 'minmax(0, 1fr)' } }}>
      <Box sx={stack}>{children}</Box>
      {side && <Box sx={{ ...stack, order: { xs: sideFirst ? -1 : 0, lg: 0 } }}>{side}</Box>}
    </Box>
  )
}

export default Columns
