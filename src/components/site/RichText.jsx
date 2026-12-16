import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { readBlocks } from '../../helper/richText.js'

/** Text an admin wrote, with its paragraphs, lists and headings (helper/richText.js). */
function RichText({ text, sx }) {
  return (
    <Box sx={{ display: 'grid', gap: 2, maxWidth: 720, overflowWrap: 'break-word', ...sx }}>
      {readBlocks(text).map((block, index) => {
        if (block.kind === 'heading') return <Typography key={index} variant="h3" sx={{ mt: index > 0 ? 1.5 : 0 }}>{block.text}</Typography>
        if (block.kind === 'list') {
          return (
            <Box key={index} component="ul" sx={{ m: 0, pl: 2.75, '& > li': { pl: 0.5, pb: 0.75 }, '& > li::marker': { color: 'primary.main' } }}>
              {block.items.map((item, at) => <Typography key={at} component="li">{item}</Typography>)}
            </Box>
          )
        }
        return <Typography key={index} sx={{ whiteSpace: 'pre-line' }}>{block.text}</Typography>
      })}
    </Box>
  )
}

export default RichText
