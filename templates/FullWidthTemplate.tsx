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
  .nm9az4o51j8y {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0a0a0a;
    color: #fff;
    min-height: 100vh;
  }

  .k9u1l09o1px5 {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    padding: 1.5rem 3rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 100;
    background: rgba(10, 10, 10, 0.9);
    backdrop-filter: blur(20px);
  }

  .zwtv90modcq9 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #fff;
    text-decoration: none;
  }

  .o1lk4ybs6opy {
    display: flex;
    gap: 2.5rem;
    align-items: center;
  }

  .o1lk4ybs6opy a {
    color: rgba(255,255,255,0.7);
    text-decoration: none;
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.3s;
  }

  .o1lk4ybs6opy a:hover {
    color: #fff;
  }

  .oilacdkn0j6p {
    min-height: 100vh;
    display: flex;
    align-items: center;
    position: relative;
    overflow: hidden;
  }

  .q5w3uaekm7wu {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }

  .rs2k31cvlxdq {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.7) 50%, rgba(10,10,10,0.3) 100%);
  }

  .jbj3jpdz0gzf {
    position: relative;
    padding: 0 3rem;
    max-width: 50%;
  }

  .zccp1f9nddi7 {
    display: inline-block;
    background: linear-gradient(135deg, #ff6b6b, #ff8e53);
    color: #fff;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1.5rem;
  }

  .oilacdkn0j6p h1 {
    font-size: 4.5rem;
    font-weight: 700;
    line-height: 1.05;
    margin-bottom: 1.5rem;
    letter-spacing: -0.03em;
  }

  .oilacdkn0j6p p {
    font-size: 1.25rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.7;
    margin-bottom: 2.5rem;
    max-width: 500px;
  }

  .inqbastotkp1 {
    display: inline-block;
    background: #fff;
    color: #0a0a0a;
    padding: 1rem 2.5rem;
    font-size: 1rem;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, box-shadow 0.3s;
  }

  .inqbastotkp1:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255,255,255,0.2);
  }

  .m8ac4seqwif7 {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: #fff;
    margin-left: 1rem;
  }

  .m8ac4seqwif7:hover {
    background: rgba(255,255,255,0.1);
    box-shadow: none;
  }

  .m1ewroayzh5n {
    min-height: 100vh;
    display: flex;
    position: relative;
  }

  .m1ewroayzh5n:nth-child(even) {
    flex-direction: row-reverse;
  }

  .cl46f7iv26h1 {
    width: 50%;
    background-size: cover;
    background-position: center;
  }

  .urd0tx8sbn1g {
    width: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4rem 5rem;
    background: #0a0a0a;
  }

  .m1ewroayzh5n:nth-child(even) .urd0tx8sbn1g {
    background: #111;
  }

  .m1ewroayzh5n h2 {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    letter-spacing: -0.02em;
  }

  .gx5ygewtomjx {
    font-size: 1.125rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.8;
  }

  .m1ewroayzh5n .inqbastotkp1 {
    margin-top: 2.5rem;
    align-self: flex-start;
  }

  .as0mvi5frg58 {
    padding: 6rem 3rem;
    max-width: 900px;
    margin: 0 auto;
  }

  .as0mvi5frg58 h2 {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }

  .dszhu19408al {
    font-size: 1.125rem;
    line-height: 1.9;
    color: rgba(255,255,255,0.8);
  }

  .dszhu19408al h2, .dszhu19408al h3 {
    color: #fff;
    margin: 2.5rem 0 1rem;
  }

  .dszhu19408al p {
    margin-bottom: 1.5rem;
  }

  .dszhu19408al a {
    color: #ff8e53;
  }

  .tjh966alrfi4 {
    background: #050505;
    padding: 4rem 3rem;
    text-align: center;
  }

  .lqr7lc6zcung {
    color: rgba(255,255,255,0.4);
    font-size: 0.875rem;
  }

  .zw7z22ezfltl {
    padding: 6rem 3rem;
    background: #111;
  }

  .lscogkv9roje {
    max-width: 900px;
    margin: 0 auto;
  }

  .zw7z22ezfltl h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 3rem;
    text-align: center;
  }

  .j5zbmq4acksl {
    background: #1a1a1a;
    border: 1px solid #222;
    padding: 1.5rem 2rem;
    margin-bottom: 1rem;
  }

  .k2kj3r23gik5 {
    font-size: 1.125rem;
    font-weight: 600;
    color: #fff;
    margin-bottom: 0.75rem;
  }

  .t4yb9929j9w9 {
    color: rgba(255,255,255,0.6);
    line-height: 1.7;
  }

  @media (max-width: 1024px) {
    .oilacdkn0j6p h1 { font-size: 3rem; }
    .jbj3jpdz0gzf { max-width: 70%; }
    .m1ewroayzh5n { flex-direction: column !important; min-height: auto; }
    .cl46f7iv26h1 { width: 100%; height: 50vh; }
    .urd0tx8sbn1g { width: 100%; padding: 3rem 2rem; }
    .m1ewroayzh5n h2 { font-size: 2rem; }
  }

  @media (max-width: 768px) {
    .oilacdkn0j6p h1 { font-size: 2.25rem; }
    .jbj3jpdz0gzf { max-width: 100%; padding: 0 1.5rem; }
    .o1lk4ybs6opy { display: none; }
    .k9u1l09o1px5 { padding: 1rem 1.5rem; }
    .m8ac4seqwif7 { margin-left: 0; margin-top: 1rem; display: block; }
  }
`

export default function FullWidthTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="nm9az4o51j8y">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="k9u1l09o1px5">
        <a href="/" className="zwtv90modcq9">
          {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '36px'}} /> : siteName}
        </a>
        <nav className="o1lk4ybs6opy">
          <a href="/">Home</a>
          {site.pages?.map((p, i) => (
            <a key={i} href={`/${p.slug}`}>{p.title}</a>
          ))}
          {site.redirect_link && (
            <a href={site.redirect_link} className="inqbastotkp1" style={{padding: '0.6rem 1.5rem', fontSize: '0.85rem'}}>
              {site.register_text || 'Sign Up'}
            </a>
          )}
        </nav>
      </header>

      <section className="oilacdkn0j6p">
        {page.hero_image?.url && (
          <div className="q5w3uaekm7wu" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="rs2k31cvlxdq" />
        <div className="jbj3jpdz0gzf">
          {page.hero_badge && <span className="zccp1f9nddi7">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          <div>
            {page.cta_text && page.cta_link && (
              <a href={page.cta_link} className="inqbastotkp1">{page.cta_text}</a>
            )}
            {site.login_text && site.redirect_link && (
              <a href={site.redirect_link} className="inqbastotkp1 m8ac4seqwif7">{site.login_text}</a>
            )}
          </div>
        </div>
      </section>

      {page.content && (
        <div className="as0mvi5frg58">
          <div className="dszhu19408al" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="m1ewroayzh5n">
          {section.image?.url ? (
            <div className="cl46f7iv26h1" style={{ backgroundImage: `url(${section.image.url})` }} />
          ) : (
            <div className="cl46f7iv26h1" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }} />
          )}
          <div className="urd0tx8sbn1g">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="gx5ygewtomjx" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="inqbastotkp1">{section.cta_text}</a>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <section className="zw7z22ezfltl">
          <div className="lscogkv9roje">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="j5zbmq4acksl">
                <div className="k2kj3r23gik5">{item.question}</div>
                <div className="t4yb9929j9w9">{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="tjh966alrfi4">
        <p className="lqr7lc6zcung">
          {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
        </p>
      </footer>
    </div>
  )
}
