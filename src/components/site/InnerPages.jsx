import { useParams, useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import NewsCards, { PostLine } from './NewsCards.jsx'
import PageTop from './PageTop.jsx'
import RichText from './RichText.jsx'
import SitePicture from './SitePicture.jsx'
import SiteSections from './sections/SiteSections.jsx'
import PageLoader from '../common/PageLoader.jsx'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import { useLinkTo, useSiteView } from '../../hooks/useSiteView.js'

/** While a page is on its way, and when there is none at this address. */
function Waiting({ error }) {
  const linkTo = useLinkTo()
  if (!error) return <PageLoader />
  const isGone = error.status === 404
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 8, md: 14 } }}>
      <title>Not found</title>
      <meta name="robots" content="noindex" />
      <Typography variant="h1" sx={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>{isGone ? 'This page is not here any more' : 'This page could not be loaded'}</Typography>
      <Typography sx={{ mt: 2 }}>{isGone ? 'It may have moved. The front page leads to everything there is.' : error.message}</Typography>
      <Button {...linkTo('/')} variant="contained" size="large" sx={{ mt: 4 }}>To the front page</Button>
    </Container>
  )
}

/** One of the pages the hospital wrote, at /page/:slug. */
export function WrittenPage() {
  const { slug } = useParams()
  const { name } = useSiteView().site
  const { data: page, error } = useSiteContent('page', slug)
  if (!page) return <Waiting error={error} />
  return (
    <>
      <title>{`${page.title} · ${name}`}</title>
      {page.summary && <meta name="description" content={page.summary} />}
      <PageTop title={page.title} summary={page.summary} />
      <SiteSections sections={page.sections} />
    </>
  )
}

/** Everything that came out, the newest first, at /news. Older ones are at /news?page=2 and so on. */
export function NewsPage() {
  const { name } = useSiteView().site
  const linkTo = useLinkTo()
  const [searchParams] = useSearchParams()
  const page = Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1)
  const { data, error } = useSiteContent('news', page)
  if (!data) return <Waiting error={error} />
  const { posts, hasOlder } = data
  return (
    <>
      <title>{`News · ${name}`}</title>
      <PageTop title="News" />
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        {posts.length > 0 ? <NewsCards posts={posts} titleAs="h2" /> : <Typography>{page > 1 ? 'There is nothing older.' : 'Nothing yet. Come back another day.'}</Typography>}
        {(page > 1 || hasOlder) && (
          <Box component="nav" aria-label="More news" sx={{ display: 'flex', gap: 1.5, mt: 4 }}>
            {page > 1 && <Button {...linkTo(page > 2 ? `/news?page=${page - 1}` : '/news')} variant="outlined" size="large">Newer</Button>}
            {hasOlder && <Button {...linkTo(`/news?page=${page + 1}`)} variant="outlined" size="large">Older</Button>}
          </Box>
        )}
      </Container>
    </>
  )
}

/** One piece of news, at /news/:slug. */
export function NewsPostPage() {
  const { slug } = useParams()
  const { name } = useSiteView().site
  const linkTo = useLinkTo()
  const { data: post, error } = useSiteContent('post', slug)
  if (!post) return <Waiting error={error} />
  return (
    <article>
      <title>{`${post.title} · ${name}`}</title>
      {post.summary && <meta name="description" content={post.summary} />}
      <PageTop title={post.title} summary={post.summary} above={<PostLine post={post} sx={{ mb: 1.5 }} />} />
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Box sx={{ maxWidth: 820 }}>
          {post.picture && <SitePicture picture={post.picture} sx={{ mb: 4, maxHeight: 520, borderRadius: 3 }} />}
          <RichText text={post.body} />
          <Typography sx={{ mt: 5 }}><Link {...linkTo('/news')}>All news</Link></Typography>
        </Box>
      </Container>
    </article>
  )
}
