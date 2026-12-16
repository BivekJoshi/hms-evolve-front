import Box from '@mui/material/Box'
import Letterhead from '../common/Letterhead.jsx'

/**
 * A letter or form on the hospital's paper. Only exists on paper. `facts` are
 * `[label, value]` pairs under the heading, `sections` `[title, text]` pairs, and
 * `signatures` the lines to sign on, each with the words below it.
 */
function LetterSheet({ hospital, title, facts, sections, signatures }) {
  return (
    <Box component="article" aria-label={title} sx={{ display: 'none', '@media print': { display: 'block' }, color: '#000', fontSize: '11pt', lineHeight: 1.5 }}>
      <Letterhead hospital={hospital} title={title} />
      <Box component="dl" sx={{ m: 0, mb: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 4 }}>
        {facts.filter(([, value]) => value).map(([label, value]) => (
          <Box key={label} sx={{ display: 'flex', gap: 1 }}>
            <Box component="dt" sx={{ minWidth: '28mm' }}>{label}</Box>
            <Box component="dd" sx={{ m: 0, fontWeight: 600 }}>{value}</Box>
          </Box>
        ))}
      </Box>
      {sections.filter(([, text]) => text).map(([label, text]) => (
        <Box key={label} sx={{ mb: 2, breakInside: 'avoid' }}>
          <Box sx={{ fontWeight: 700 }}>{label}</Box>
          <Box sx={{ whiteSpace: 'pre-line' }}>{text}</Box>
        </Box>
      ))}
      <Box sx={{ display: 'flex', justifyContent: signatures.length > 1 ? 'space-between' : 'flex-end', gap: 4, mt: '22mm', breakInside: 'avoid' }}>
        {signatures.map((name) => (
          <Box key={name} sx={{ width: '65mm', borderTop: '1px solid #000', pt: 0.5, textAlign: 'center', whiteSpace: 'pre-line' }}>{name}</Box>
        ))}
      </Box>
    </Box>
  )
}

export default LetterSheet
