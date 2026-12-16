import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { readBlocks, readWords } from '../../helper/richText.js'
import { useLinkTo } from '../../hooks/useSiteView.js'

/** Words with their bold parts and links. */
function Words({ text }) {
  const linkTo = useLinkTo()
  return readWords(text).map((part, index) => {
    if (part.href) return <Link key={index} {...linkTo(part.href)} sx={{ overflowWrap: 'anywhere' }}>{part.text}</Link>
    return part.isBold ? <strong key={index}>{part.text}</strong> : part.text
  })
}

/** Text an admin wrote, with its paragraphs, lists and headings (helper/richText.js). */
function RichText({ text, sx }) {
  return (
    <Box sx={{ display: 'grid', gap: 2, maxWidth: 720, overflowWrap: 'break-word', ...sx }}>
      {readBlocks(text).map((block, index) => {
        if (block.kind === 'heading') return <Typography key={index} variant="h3" sx={{ mt: index > 0 ? 1.5 : 0 }}><Words text={block.text} /></Typography>
        if (block.kind === 'list') {
          return (
            <Box key={index} component="ul" sx={{ m: 0, pl: 2.75, '& > li': { pl: 0.5, pb: 0.75 }, '& > li::marker': { color: 'primary.main' } }}>
              {block.items.map((item, at) => <Typography key={at} component="li"><Words text={item} /></Typography>)}
            </Box>
          )
        }
        return <Typography key={index} sx={{ whiteSpace: 'pre-line' }}><Words text={block.text} /></Typography>
      })}
    </Box>
  )
}

export default RichText
