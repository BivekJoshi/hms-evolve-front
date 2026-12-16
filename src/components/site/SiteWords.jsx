import { useState } from 'react'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined'
import RichText from './RichText.jsx'
import { useSiteView } from '../../hooks/useSiteView.js'
import { tokens } from '../../theme/tokens.js'

const FIRST = 6

/** What people said about the hospital, with their consent. */
export function Testimonials({ testimonials }) {
  const { quote } = useSiteView().design
  const [isAll, setIsAll] = useState(false)
  const shown = isAll ? testimonials : testimonials.slice(0, FIRST)
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${Math.min(3, testimonials.length)}, minmax(0, 1fr))` }, columnGap: 5, rowGap: 4 }}>
        {shown.map(({ name, detail, text }, index) => (
          <Box key={`${index}-${name}`} component="figure" sx={{ m: 0, maxWidth: 680 }}>
            <Typography component="blockquote" sx={{ m: 0, fontSize: testimonials.length < 3 ? '1.3rem' : undefined, lineHeight: 1.55, whiteSpace: 'pre-line', overflowWrap: 'break-word', ...quote }}>“{text}”</Typography>
            <Box component="figcaption" sx={{ mt: 1.5 }}>
              <Typography component="span" sx={{ display: 'block', fontWeight: 600 }}>{name}</Typography>
              {detail && <Typography component="span" variant="body2" color="textSecondary">{detail}</Typography>}
            </Box>
          </Box>
        ))}
      </Box>
      {shown.length < testimonials.length && <Button variant="outlined" size="large" onClick={() => setIsAll(true)} sx={{ mt: 4 }}>Show all {testimonials.length}</Button>}
    </>
  )
}

/** Questions patients often ask, the answer under each when it is opened. */
export function Faqs({ faqs }) {
  return (
    <Box sx={{ borderTop: `1px solid ${tokens.lineStrong}` }}>
      {faqs.map(({ question, answer }, index) => (
        <Accordion key={`${index}-${question}`} disableGutters elevation={0} square sx={{ bgcolor: 'transparent', borderBottom: `1px solid ${tokens.lineStrong}`, '&::before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreOutlined />} sx={{ px: 0, '& .MuiAccordionSummary-content': { my: 2 } }}>
            <Typography component="span" sx={{ fontWeight: 600 }}>{question}</Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0, pt: 0, pb: 2.5 }}>
            <RichText text={answer} />
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  )
}
