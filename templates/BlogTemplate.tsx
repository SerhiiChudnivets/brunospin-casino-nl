import React from 'react'

interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
}

interface ContentSection {
  id?: number
  heading?: string
  text?: string
  image?: MediaFile
  cta_text?: string
  cta_link?: string
  layout?: string
}

interface PageData {
  title: string
  slug: string
  content?: string
  seo_title?: string
  seo_description?: string
  html_head?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  hero_image?: MediaFile
  cta_text?: string
  cta_link?: string
  sections?: ContentSection[]
  template?: string
  faq_title?: string
  FAQ?: { id?: number; question: string; answer: string }[]
}

interface SiteData {
  name: string
  url: string
  site_name?: string
  accent_color?: string
  footer_text?: string
  allow_indexing?: boolean
  logo?: MediaFile
  login_text?: string
  register_text?: string
  redirect_link?: string
  pages?: PageData[]
  header_menu?: any[]
  footer_menu?: any[]
}

const getMediaAlt = (media?: MediaFile | null, fallback = '') => {
  if (!media) return fallback
  return media.alt || media.alternativeText || media.name || fallback
}

const styles = `
  .x9xa4gd3tp2d {
    font-family: 'Georgia', 'Times New Roman', serif;
    background: #fafafa;
    color: #333;
    min-height: 100vh;
  }

  .xtav8htdusup {
    background: #fff;
    border-bottom: 1px solid #eee;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .w8ktyci7xw9i {
    max-width: 700px;
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .cevole9ne1zd {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.25rem;
    font-weight: 700;
    color: #1a1a1a;
    text-decoration: none;
  }

  .fmzzzh5e5fta {
    display: flex;
    gap: 1.5rem;
  }

  .fmzzzh5e5fta a {
    color: #666;
    text-decoration: none;
    font-size: 0.9rem;
    transition: color 0.3s;
  }

  .fmzzzh5e5fta a:hover {
    color: #1a1a1a;
  }

  .mg6z9lfqxgbm {
    max-width: 700px;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  .bofaru6sabr4 {
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #eee;
  }

  .i5nbx9dd5mk7 {
    display: inline-block;
    background: #f0f0f0;
    color: #666;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 1rem;
  }

  .mg6z9lfqxgbm h1 {
    font-size: 2.5rem;
    line-height: 1.2;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 400;
  }

  .g8t9o6h3sua3 {
    font-size: 1.25rem;
    color: #666;
    line-height: 1.6;
    font-style: italic;
  }

  .dyykt0xaxu48 {
    width: 100%;
    margin: 2rem 0;
    border-radius: 8px;
  }

  .t605xq5ng7pq {
    font-size: 1.125rem;
    line-height: 1.9;
    color: #444;
  }

  .t605xq5ng7pq h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin: 3rem 0 1.5rem;
    font-weight: 400;
  }

  .t605xq5ng7pq h3 {
    font-size: 1.375rem;
    color: #1a1a1a;
    margin: 2.5rem 0 1rem;
    font-weight: 600;
  }

  .t605xq5ng7pq p {
    margin-bottom: 1.75rem;
  }

  .t605xq5ng7pq a {
    color: #0066cc;
    text-decoration: underline;
  }

  .t605xq5ng7pq blockquote {
    border-left: 3px solid #ddd;
    padding-left: 1.5rem;
    margin: 2rem 0;
    font-style: italic;
    color: #666;
  }

  .t605xq5ng7pq ul, .t605xq5ng7pq ol {
    margin: 1.5rem 0;
    padding-left: 1.5rem;
  }

  .t605xq5ng7pq li {
    margin-bottom: 0.75rem;
  }

  .t605xq5ng7pq img {
    max-width: 100%;
    border-radius: 8px;
    margin: 2rem 0;
  }

  .puwh653xdomf {
    margin: 3rem 0;
    padding: 2rem;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  }

  .puwh653xdomf h2 {
    font-size: 1.5rem;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 600;
    font-family: 'Space Grotesk', sans-serif;
  }

  .nyzk8ny675st {
    color: #555;
    line-height: 1.8;
  }

  .puwh653xdomf img {
    width: 100%;
    border-radius: 8px;
    margin-top: 1.5rem;
  }

  .bl2lf0tyl1eq {
    display: inline-block;
    background: #1a1a1a;
    color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    text-decoration: none;
    margin-top: 1rem;
    transition: background 0.3s;
  }

  .bl2lf0tyl1eq:hover {
    background: #333;
  }

  .yfhlcel371xs {
    background: #fff;
    border-top: 1px solid #eee;
    padding: 2rem;
    text-align: center;
    color: #999;
    font-size: 0.875rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .g3bpaz42o1b2 {
    margin: 3rem 0;
  }

  .g3bpaz42o1b2 h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin-bottom: 1.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .t9yb64758dum {
    padding: 1.5rem 0;
    border-bottom: 1px solid #eee;
  }

  .fotxbnmerzwi {
    font-size: 1.125rem;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 0.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .gg5qende8a6w {
    color: #555;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .mg6z9lfqxgbm h1 { font-size: 1.75rem; }
    .t605xq5ng7pq { font-size: 1rem; }
    .fmzzzh5e5fta { display: none; }
  }
`

export default function BlogTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="x9xa4gd3tp2d">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="xtav8htdusup">
        <div className="w8ktyci7xw9i">
          <a href="/" className="cevole9ne1zd">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '32px'}} /> : siteName}
          </a>
          <nav className="fmzzzh5e5fta">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <article className="mg6z9lfqxgbm">
        <header className="bofaru6sabr4">
          {page.hero_badge && <span className="i5nbx9dd5mk7">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p className="g8t9o6h3sua3">{page.hero_subtitle}</p>}
        </header>

        {page.hero_image?.url && (
          <img src={page.hero_image.url} alt={getMediaAlt(page.hero_image, page.title)} className="dyykt0xaxu48" />
        )}

        {page.content && (
          <div className="t605xq5ng7pq" dangerouslySetInnerHTML={{ __html: page.content }} />
        )}

        {page.sections?.map((section, index) => (
          <div key={section.id || index} className="puwh653xdomf">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="nyzk8ny675st" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.image?.url && <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="bl2lf0tyl1eq">{section.cta_text}</a>
            )}
          </div>
        ))}

        {page.cta_text && page.cta_link && (
          <div style={{textAlign: 'center', marginTop: '3rem'}}>
            <a href={page.cta_link} className="bl2lf0tyl1eq">{page.cta_text}</a>
          </div>
        )}
        {page.FAQ && page.FAQ.length > 0 && (
          <div className="g3bpaz42o1b2">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="t9yb64758dum">
                <div className="fotxbnmerzwi">{item.question}</div>
                <div className="gg5qende8a6w">{item.answer}</div>
              </div>
            ))}
          </div>
        )}
      </article>

      <footer className="yfhlcel371xs">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}`}
      </footer>
    </div>
  )
}
