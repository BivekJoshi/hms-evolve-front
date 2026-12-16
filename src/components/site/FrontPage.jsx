import { useEffect } from 'react'
import NewsCards from './NewsCards.jsx'
import RichText from './RichText.jsx'
import SiteContact from './SiteContact.jsx'
import SiteDoctors from './SiteDoctors.jsx'
import SiteSection from './SiteSection.jsx'
import { Faqs, Testimonials } from './SiteWords.jsx'
import SiteSections from './sections/SiteSections.jsx'
import { partsOf } from '../../helper/site.js'
import { useSiteView } from '../../hooks/useSiteView.js'

/** The front page: the design's top, then each part that has something in it. */
function FrontPage() {
  const { site: { name, page }, design: { Hero }, cover } = useSiteView()
  const { doctors, departments, about, testimonials, faqs, sections, news } = page
  const parts = partsOf(page)
  const description = page.searchText ?? page.intro

  // Opened at one of its parts ("/#doctors"): that part was not there yet when the browser looked
  // for it, and it moves once more when the fonts have come.
  useEffect(() => {
    const scroll = () => document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    document.fonts.ready.then(scroll)
  }, [])

  return (
    <>
      <title>{page.headline ? `${name} · ${page.headline}` : name}</title>
      {description && <meta name="description" content={description} />}
      <Hero name={name} page={page} cover={cover} parts={parts} />
      {(doctors.length > 0 || departments.length > 0) && (
        <SiteSection id="doctors" title={doctors.length > 0 ? 'Our doctors and their week' : 'Our departments'}>
          <SiteDoctors departments={departments} doctors={doctors} />
        </SiteSection>
      )}
      {about && (
        <SiteSection id="about" title={`About ${name}`} ground="TINT" beside>
          <RichText text={about} />
        </SiteSection>
      )}
      <SiteSections sections={sections} />
      {news.length > 0 && (
        <SiteSection id="news" title="News">
          <NewsCards posts={news} hasMore />
        </SiteSection>
      )}
      {testimonials.length > 0 && (
        <SiteSection id="testimonials" title="What our patients say">
          <Testimonials testimonials={testimonials} />
        </SiteSection>
      )}
      {faqs.length > 0 && (
        <SiteSection id="questions" title="Questions people ask us" ground="TINT" beside>
          <Faqs faqs={faqs} />
        </SiteSection>
      )}
      {parts.some((part) => part.id === 'contact') && (
        <SiteSection id="contact" title="Where we are, and how to reach us" beside>
          <SiteContact name={name} page={page} />
        </SiteSection>
      )}
    </>
  )
}

export default FrontPage
