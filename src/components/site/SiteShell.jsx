import { use } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import SiteFooter from './SiteFooter.jsx'
import SiteHeader from './SiteHeader.jsx'
import { loadDesign } from './designs/index.js'
import { SiteContext } from '../../context/siteContext.js'
import Look from '../../theme/Look.jsx'

/**
 * A hospital's web page: its header and footer, with the front page or one of the others
 * between them, in the design and colours the hospital chose. `site` is the server's
 * `{ name, logoAt, look, page }`, `source` where the rest is read (api/website.js).
 * `isDark` is ignored by a design that is always dark.
 */
function SiteShell({ site, source, look, isDark, isPreview = false, children }) {
  const design = use(loadDesign(look.design))
  const { name, logoAt, page } = site
  const isNight = design.isAlwaysDark || isDark
  const view = {
    site,
    source,
    look,
    design,
    isDark: isNight,
    isPreview,
    logo: logoAt && source.logoUrl(logoAt),
    cover: page.coverAt && source.coverUrl(page.coverAt),
  }

  return (
    <SiteContext value={view}>
      <ThemeProvider theme={design.theme}>
        <title>{name}</title>
        {!page.isListed && <meta name="robots" content="noindex" />}
        <Look colors={look} isDark={isNight} sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'clip', fontFamily: 'fontFamily', ...design.page }}>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </Look>
      </ThemeProvider>
    </SiteContext>
  )
}

export default SiteShell
