import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import SitePicture from './SitePicture.jsx'
import { POST_KINDS } from '../../constants/website.js'
import { useLinkTo, useSiteView } from '../../hooks/useSiteView.js'
import { formatPastDay } from '../../utils/hospitalTime.js'

/** "Notice, 16 Dec 2026". In the preview also what has no date yet. */
export const PostLine = ({ post, sx }) => (
  <Typography variant="body2" color="textSecondary" sx={sx}>
    {POST_KINDS[post.kind].label}, {post.publishedAt ? <time dateTime={post.publishedAt}>{formatPastDay(post.publishedAt, 'AD')}</time> : 'draft'}
  </Typography>
)

/** News side by side, the newest first. `hasMore` leads to all of them. */
function NewsCards({ posts, hasMore = false, titleAs = 'h3' }) {
  const { design } = useSiteView()
  const linkTo = useLinkTo()
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 3 }}>
        {posts.map((post) => (
          <Box key={post.slug} component="article" sx={{ position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden', ...design.card }}>
            {post.picture && <SitePicture picture={post.picture} sx={{ aspectRatio: '16 / 10' }} />}
            <Box sx={{ p: 2.5 }}>
              <PostLine post={post} />
              <Typography variant="h3" component={titleAs} sx={{ mt: 0.5 }}>
                {/* The whole card leads there */}
                <Link {...linkTo(`/news/${post.slug}`)} color="inherit" underline="hover" sx={{ '&::after': { content: '""', position: 'absolute', inset: 0 } }}>{post.title}</Link>
              </Typography>
              {post.summary && <Typography sx={{ mt: 1 }}>{post.summary}</Typography>}
            </Box>
          </Box>
        ))}
      </Box>
      {hasMore && <Button {...linkTo('/news')} variant="outlined" size="large" sx={{ mt: 4 }}>All news</Button>}
    </>
  )
}

export default NewsCards
