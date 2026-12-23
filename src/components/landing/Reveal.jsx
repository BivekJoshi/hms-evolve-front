import Box from '@mui/material/Box'
import * as m from 'motion/react-m'

const ELEMENTS = { div: m.div, li: m.li }

/** Comes up quietly when it is scrolled into view, once. `order`: its place among what comes up together. */
function Reveal({ as = 'div', order = 0, sx, children }) {
  return (
    <Box
      component={ELEMENTS[as]}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, delay: order * 0.08, ease: [0.16, 1, 0.3, 1] }}
      sx={{ ...sx, '@media print': { opacity: '1 !important', transform: 'none !important' } }}
    >
      {children}
    </Box>
  )
}

export default Reveal
