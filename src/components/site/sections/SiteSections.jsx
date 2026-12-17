import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import Gallery from './Gallery.jsx'
import NewsCards from '../NewsCards.jsx'
import RichText from '../RichText.jsx'
import SiteContact from '../SiteContact.jsx'
import SiteDoctors from '../SiteDoctors.jsx'
import SitePicture from '../SitePicture.jsx'
import SiteSection from '../SiteSection.jsx'
import { Faqs, Testimonials } from '../SiteWords.jsx'
import { stepsIn } from '../../../helper/site.js'
import { useLinkTo, useSiteView } from '../../../hooks/useSiteView.js'
import { tokens } from '../../../theme/tokens.js'
import { formatBytes } from '../../../utils/format.js'

/** A button that leads somewhere, or nothing while its page isn't there. */
function LinkButton({ link, ...props }) {
  const linkTo = useLinkTo()
  return link && <Button size="large" {...linkTo(link.href)} {...props}>{link.label}</Button>
}

function Feature({ section: { title, text, picture, side, link } }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, columnGap: 7, rowGap: 3, alignItems: 'center' }}>
      {picture && <SitePicture picture={picture} sx={{ order: { md: side === 'RIGHT' ? 1 : 0 }, aspectRatio: '4 / 3', borderRadius: 3 }} />}
      <Box>
        {title && <Typography variant="h2" sx={{ mb: 2.5, textWrap: 'balance' }}>{title}</Typography>}
        {text && <RichText text={text} />}
        <LinkButton link={link} variant="contained" sx={{ mt: 3 }} />
      </Box>
    </Box>
  )
}

function Cards({ section: { items } }) {
  const { design } = useSiteView()
  const linkTo = useLinkTo()
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))', gap: 3 }}>
      {items.map(({ title, text, picture, link }, index) => (
        <Box key={index} component="li" sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', ...design.card }}>
          {picture && <SitePicture picture={picture} sx={{ aspectRatio: '16 / 10' }} />}
          <Box sx={{ p: 2.5 }}>
            <Typography variant="h3">{title}</Typography>
            {text && <Typography sx={{ mt: 1, whiteSpace: 'pre-line' }}>{text}</Typography>}
            {link && <Link {...linkTo(link.href)} sx={{ display: 'inline-block', mt: 1.5, fontWeight: 600 }}>{link.label}</Link>}
          </Box>
        </Box>
      ))}
    </Box>
  )
}

const Figures = ({ section: { items } }) => (
  <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', columnGap: 4, rowGap: 3.5 }}>
    {items.map(({ value, label }, index) => (
      <Box key={index} sx={{ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'flex-end' }}>
        <Typography component="dt">{label}</Typography>
        <Typography component="dd" variant="h1" sx={{ m: 0, color: 'primary.main', fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}>{value}</Typography>
      </Box>
    ))}
  </Box>
)

/** One after the other, so they are numbered. */
const Steps = ({ section: { items } }) => (
  <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: `repeat(${items.length % 3 === 0 ? 3 : Math.min(4, items.length)}, minmax(0, 1fr))` }, columnGap: 4, rowGap: 4 }}>
    {items.map(({ title, text }, index) => (
      <Box key={index} component="li" sx={{ display: 'grid', gridTemplateColumns: { xs: '40px minmax(0, 1fr)', sm: 'minmax(0, 1fr)' }, columnGap: 2, rowGap: 1.5, alignContent: 'start' }}>
        <Box aria-hidden sx={{ width: 40, height: 40, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: 'primary.main', color: tokens.onWard, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{index + 1}</Box>
        <Box>
          <Typography variant="h3">{title}</Typography>
          {text && <Typography sx={{ mt: 0.75, whiteSpace: 'pre-line' }}>{text}</Typography>}
        </Box>
      </Box>
    ))}
  </Box>
)

const Logos = ({ section: { items } }) => (
  <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 5, rowGap: 3 }}>
    {items.map(({ picture, caption }, index) => (
      <li key={index}><SitePicture picture={{ ...picture, alt: caption ?? picture.alt }} title={caption ?? undefined} sx={{ width: 'auto', height: 56, maxWidth: 180, objectFit: 'contain', borderRadius: 1, bgcolor: tokens.plate }} /></li>
    ))}
  </Box>
)

function Files({ section: { items } }) {
  const { source } = useSiteView()
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, borderTop: `1px solid ${tokens.lineStrong}` }}>
      {items.map(({ label, file, picture }, index) => {
        const { key, name, alt, fileSize } = file ?? picture
        return (
          <Box key={index} component="li" sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2, borderBottom: `1px solid ${tokens.lineStrong}` }}>
            <DescriptionOutlined aria-hidden sx={{ color: 'primary.main' }} />
            <Link href={source.fileUrl(key)} target="_blank" rel="noopener" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{label ?? name ?? alt ?? 'Picture'}</Link>
            {fileSize && <Typography variant="body2" color="textSecondary" sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>PDF, {formatBytes(fileSize)}</Typography>}
          </Box>
        )
      })}
    </Box>
  )
}

const Call = ({ section: { text, link } }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 5, rowGap: 3 }}>
    <Typography variant="h2" component="p" sx={{ flex: '1 1 420px', maxWidth: 760, textWrap: 'balance' }}>{text}</Typography>
    <LinkButton link={link} variant="contained" />
  </Box>
)

const Contact = () => {
  const { name, page } = useSiteView().site
  return <SiteContact name={name} page={page} />
}

/** How each kind of section is shown. `isEmpty`: left out, as there is nothing to show. `beside`: its title stands to its left. */
const KINDS = {
  TEXT: { Content: ({ section }) => <RichText text={section.text} />, beside: true, isEmpty: ({ text }) => !text },
  FEATURE: { Content: Feature, hasOwnTitle: true },
  CARDS: { Content: Cards },
  FIGURES: { Content: Figures },
  STEPS: { Content: Steps },
  GALLERY: { Content: Gallery },
  LOGOS: { Content: Logos },
  QUESTIONS: { Content: ({ section }) => <Faqs faqs={section.items.filter(({ question, answer }) => question && answer)} />, beside: true },
  FILES: { Content: Files, beside: true },
  CALL: { Content: Call, isEmpty: ({ text }) => !text },
  DOCTORS: { Content: ({ section: { doctors } }) => <SiteDoctors doctors={doctors} departments={[...new Set(doctors.map((doctor) => doctor.department).filter(Boolean))].sort()} />, isEmpty: ({ doctors }) => doctors.length === 0 },
  NEWS: { Content: ({ section }) => <NewsCards posts={section.posts} hasMore />, isEmpty: ({ posts }) => posts.length === 0 },
  TESTIMONIALS: { Content: ({ section }) => <Testimonials testimonials={section.testimonials} />, isEmpty: ({ testimonials }) => testimonials.length === 0 },
  CONTACT: { Content: Contact, beside: true },
}

/** The sections a page is put together from, in their order (constants/siteSections.js names them for the editor). */
function SiteSections({ sections }) {
  const steps = stepsIn(sections)
  return sections.map((section, index) => {
    const { Content, beside, hasOwnTitle, isEmpty } = KINDS[section.type]
    if (isEmpty?.(section) || section.items?.length === 0) return null
    return (
      <SiteSection key={index} id={section === steps ? 'steps' : undefined} title={hasOwnTitle ? null : section.title} ground={section.ground} beside={beside}>
        <Content section={section} />
      </SiteSection>
    )
  })
}

export default SiteSections
