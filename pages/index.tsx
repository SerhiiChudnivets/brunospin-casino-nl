import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import { renderSeoMarkup } from '../templates/seoMarkup'
import { getImageSize, ImageSize } from '../templates/imageSize'
import {array} from "prop-types";

/**
 * Внутрішні посилання в контенті (поле content з Постмаксу) → просте <a href="/шлях/">текст</a>.
 * Внутрішнє = відносний шлях ("/games/", "#anchor") або повний URL на домен сайту
 * ("https://site.com/games/" → "/games/"). Прибираються target, rel, class та інші атрибути.
 * Посилання на інші сайти лишаються без змін.
 */
function cleanInternalLinks(html: string, siteUrl?: string): string {
  if (!html || !/<a\b/i.test(html)) return html
  const host = String(siteUrl || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/[/?#].*$/, '')
    .toLowerCase()

  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    if (!hrefMatch) return tag
    const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim()

    let path: string | null = null
    if (/^\/(?!\/)/.test(href) || href.startsWith('#')) {
      path = href
    } else if (host) {
      const abs = href.match(/^(?:https?:)?\/\/([^/?#]+)(.*)$/i)
      const linkHost = abs ? abs[1].toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '') : ''
      if (abs && linkHost === host) path = abs[2] || '/'
    }
    if (path === null) return tag // посилання на інший сайт — без змін
    if (!path.startsWith('/') && !path.startsWith('#')) path = `/${path}`
    return `<a href="${path.replace(/"/g, '&quot;')}">`
  })
}

/**
 * Ділить HTML-контент (поле content з Постмаксу) на <section> по H2:
 * кожен H2 верхнього рівня + усе до наступного H2 → <section>. Контент до першого H2 лишається як є.
 * H2, вкладені в інші блоки, не чіпаються. <section> без стилів — візуально нічого не змінюється.
 */
const H2_SECTION_VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

function wrapH2Sections(html: string): string {
  if (!html || !/<h2[\s>]/i.test(html)) return html

  // Позиції H2, що стоять на верхньому рівні контенту (глибина вкладеності 0)
  const splitPoints: number[] = []
  const tagRegex = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g
  let depth = 0
  let match: RegExpExecArray | null

  while ((match = tagRegex.exec(html)) !== null) {
    if (match[0].startsWith('<!--')) continue
    const isClosing = match[1] === '/'
    const tag = match[2].toLowerCase()
    const selfClosing = match[3] === '/' || H2_SECTION_VOID_TAGS.has(tag)

    if (isClosing) {
      depth = Math.max(0, depth - 1)
    } else {
      if (tag === 'h2' && depth === 0) splitPoints.push(match.index)
      if (!selfClosing) depth += 1
    }
  }

  if (splitPoints.length === 0) return html

  let result = html.slice(0, splitPoints[0])
  splitPoints.forEach((start, i) => {
    const end = i + 1 < splitPoints.length ? splitPoints[i + 1] : html.length
    result += `<section>${html.slice(start, end)}</section>`
  })
  return result
}


interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
  formats?: any
}

interface Slot {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface SubmenuItem {
  id?: number
  label: string
  url: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
}

interface MenuItem {
  id?: number
  label: string
  url: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
  submenu?: SubmenuItem[]
}

interface Bonus {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface FaqItem {
  id?: number
  question: string
  answer: string
}

interface FooterImage {
  id?: number
  link?: string
  alt?: string
  image_alt?: string
  image?: string | MediaFile | MediaFile[] | null
}

interface CasinoData {
  // Базові поля
  name: string
  html_head?: string
  htmlHead?: string
  seoTitle?: string
  seo_title?: string
  seoDescription?: string
  seo_description?: string
  url: string
  template?: string
  language_code: string
  allow_indexing: boolean
  redirect_404s_to_homepage: boolean
  use_www_version: boolean
  
  // Уніфіковані поля шаблонів
  site_name?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  cta_text?: string
  logo?: { url: string; name?: string; alt?: string; alternativeText?: string } | null
  accent_color?: string
  tagline?: string
  features_list?: string
  footer_text?: string
  popup_text?: string
  faq_title?:string
  login_text?: string
  register_text?: string
  slots_title?: string
  bonus_title?: string
  get_bonus_btn_text?: string
  redirect_link?: string
  
  // Колірні теми
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  
  // Rich text content
  content?: string
  
  // Repeatable components
  Slots?: Slot[]
  slots?: Slot[]
  Bonuses?: Bonus[]
  bonuses?: Bonus[]
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  
  // Metadata
  _generated_at?: string
  _version?: string
  
  // Allow any other fields
  [key: string]: any
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  html, body {
  
  width: 100%;
}

  body {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--background);
    color: var(--foreground);
    line-height: 1.6;
  }

  .o4mre23llt4n {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
  }

  /* Header Styles */
  .y4samzhst1mb {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--secondary);
    backdrop-filter: blur(12px);
   
  }

  .bei7pd35og8s {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 0;
  }
  
  .mzm8hrs5tmhl {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .sa1ztx6x1jdy{
    width: 100%;
    height: 45px;
  }
  .logo-icon {
    width: 2rem;
    height: 2rem;
    color: var(--button-bg);
  }

  .ju2h1ivsxdcm {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--button-bg);
  }

  .m2zlg9dp7gb4 {
    display: flex;
    gap: 0.75rem;
  }

  .hen2ql6viq69,
  .hlxzfovpqkgj {
    display: none;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: transparent;
    color: var(--foreground);
    cursor: pointer;
  }

  .qzue1rxn7kae {
    padding: 0.5rem 1.5rem;
    font-weight: 600;
    border-radius: calc(var(--radius) * 1);
    cursor: pointer;
    transition: all 0.3s;
    border: none;
    font-size: 0.95rem;
  }

  .d0j40zqsalph {
    background: transparent;
    border: 1px solid var(--primary);
    color: var(--primary);
  }

  .d0j40zqsalph:hover {
    background: var(--primary);
    color: var(--primary-foreground);
  }

  .dr7wl3x53obw {
    background: var(--button-bg);
    color: var(--button-text-color);
  }

  .dr7wl3x53obw:hover {
    opacity: 0.9;
  }

  .ofexk5wqq0q0 {
    padding: 1rem 2rem;
    font-size: 1.125rem;
  }

  /* Navigation Styles */
  .am3ihg9az7rh li{
    list-style-type: none;
  }

  .am3ihg9az7rh {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2rem;
    overflow-x: auto;
     color: var(--primary);
  }

  .uxewmurpz83d {
    position: relative;
  }

  .htmg4cmjlw8m {
    color: var(--muted-foreground);
    text-decoration: none;
    font-weight: 500;
    white-space: nowrap;
    transition: color 0.3s;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .htmg4cmjlw8m:hover {
    color: var(--primary);
  }

  .j5skitkeoa0w {
    font-size: 10px;
    transition: transform 0.3s;
  }

  .uxewmurpz83d:hover .j5skitkeoa0w {
    transform: rotate(180deg);
  }

  .p54ygu8hwwap {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--secondary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.5rem 0;
    min-width: 200px;
    z-index: 1000;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .uxewmurpz83d:hover .p54ygu8hwwap {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .p54ygu8hwwap a {
    display: block;
    color: var(--muted-foreground);
    text-decoration: none;
    padding: 0.5rem 1rem;
    transition: all 0.3s;
    white-space: nowrap;
  }

  .p54ygu8hwwap a:hover {
    background: var(--accent);
    color: var(--primary);
  }

  .d7dujkl8b6he .am3ihg9az7rh {
    padding: 1rem 0;
    font-size: 0.875rem;
  }

  .d7dujkl8b6he .htmg4cmjlw8m {
    font-size: 0.875rem;
  }


  /* Hero Banner Styles */
  .vfu8sjze8is5 {
    position: relative;
    width: 100%;
    height: auto;
    overflow: hidden;
    padding: 5rem;
    background-size: cover;
    background-position: center center; 
  }

  .p9f3mjedhn94 {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .n562x8b3gmhn {
    position: absolute;
    inset: 0;
    
  }
  
  .v7rq1jnl8o5m { 
    position: absolute;
    background: linear-gradient(180deg, rgba(25, 25, 25, 0.00) 0%, #191919 100%); 
    height: 30px;
    width: 100%;
    bottom: -1px; 
    left: 0;
    z-index: 1; 
  }
  
  .cwtws8hunnaq{
    background: rgba(0, 0, 0, 0.75);
    padding: 1.5rem;
    border-radius: 1rem;
    margin-bottom:1rem;
  }

  .a06gt2hhnqlm {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 40rem;
  }
 

  .vacqbc260uan {
    display: inline-block;
    background: rgba(0, 0, 0, 0.8);
    color: var(--primary);
    padding: 0.25rem 1rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 1rem;
    width: fit-content;
  }

  .dqmpcdyg1tl8 {
    font-size: 3.5rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 1rem;
    line-height: 1.1;
  }

  .rj0hkxv7c7t3 {
   
  }

  .ew5xh6ryylf1 {
    font-size: 1.25rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
  }

  .n6ixhkhhmi6g {
    color: var(--muted-foreground);
    margin-bottom: 2rem;
  }

  .wv4brqar1cz6 {
    background: var(--cta-bg);
    box-shadow: 0 0 30px hsla(var(--button-bg), 0.4);
  }

  .eiy6yz1jo87p .c2kkxodmervq {
    background: var(--cta-bg);
  }
  
  .c2kkxodmervq{
     color: var(--color-main-btn);
     box-shadow: 0 0 10px var(--primary);
  }

  /* Slots Section */
  .fgc4f4lzgizm {
    padding: 2rem 0 4rem;
    background: var(--background);
  }
  
 .p719fs32qy29 {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    gap: 1rem;
    text-align: center;
}

  .qoexufw2pt4h {
    background: transparent;
    box-shadow: none;
    font-size: 2.5rem;
    line-height: 1;
    padding: 0;
}

  .dm19ckgwvks9 {
    line-height: 1.25;
    text-align: center;
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 2rem;
  }

  .x2jpksp02anb {
    position: relative;
  }

  .ufbdesorr8jc {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 10;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 50%;
    padding: 0.5rem;
    cursor: pointer;
    transition: all 0.3s;
  }

  .ufbdesorr8jc:hover {
    background: var(--secondary);
  }

  .ufbdesorr8jc:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .ughd6vcxjjj4 {
    left: -1rem;
  }

  .m2u9utmsam1b {
    right: -1rem;
  }

  .ev1v59gl1t2o {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    padding: 0 2rem;
  }

  .a3di8seck1ri {
    position: relative;
    border-radius: 0.75rem;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s;
  }

  .a3di8seck1ri:hover {
    transform: scale(1.05);
  }

  .qbrnn61wfmbh {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
  }

  .dxze9icd22is {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    opacity: 0;
    transition: opacity 0.3s;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
  }

  .a3di8seck1ri:hover .dxze9icd22is {
    opacity: 1;
  }

  .okxb8z3k7ssy {
    color: #fff;
    font-weight: 700;
    font-size: 1.125rem;
  }

  /* Bonuses Section */
  .p7qedap5atgr {
    padding: 2rem 0 4rem;
    background: var(--secondary);
  }

  .j2ue92wog6l2 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    padding: 0 2rem;
  }

  .h8eiwwvhlqyo {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: 0.75rem;
    overflow: hidden;
    border: 1px solid var(--border);
    transition: all 0.3s;
    background: var(--background);
  }
  .h8eiwwvhlqyo img{
    max-width: 100%;
    max-height: 80px;
    object-fit: cover;
  }

  .h8eiwwvhlqyo:hover {
    border-color: var(--primary);
    box-shadow: 0 0 20px hsla(var(--primary), 0.2);
  }

  .nor4kyczkkeg {
    height: 6rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #00000070;
  }

  .pqwwcpjmhi3z {
    width: 3rem;
    height: 3rem;
    color: white;
  }

  .s6ttsk92ibrl {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    flex: 1;
    text-align: center;
    background: var(--background);
    border-radius: 0 0 0.75rem 0.75rem;
  }

  .iqslrabiay15 {
    color: var(--primary);
    font-weight: 700;
    font-size: 1.125rem;
    margin-bottom: 0.25rem;
  }

  .bonus-text {
    color: var(--button-bg);
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  .s6ttsk92ibrl .qzue1rxn7kae {
    margin-top: auto;
    border-radius: 0.5rem;
  }

  /* Custom Content Section */
  .sc7370g86y91 {
    padding: 2rem 0;
    background: var(--background);
  }

  .z1jkx2tovelt {
    max-width: none;
    margin: 0 auto;
    padding: 0 2rem; /* aligned with .ev1v59gl1t2o / .j2ue92wog6l2 */
    color: var(--foreground);
    line-height: 1.5;
    font-size: 1rem;
  }

  .z1jkx2tovelt h1, .z1jkx2tovelt h2, .z1jkx2tovelt h3, .z1jkx2tovelt h4 {
    line-height: 1.25;
    color: var(--primary);
    margin: 1.5rem 0 0.75rem;
    font-weight: 700;
    text-align: center;
  }

  .z1jkx2tovelt h1 { font-size: 2.5rem; }
  .z1jkx2tovelt h2 { font-size: 2rem; }
  .z1jkx2tovelt h3 { font-size: 1.5rem; }

  .z1jkx2tovelt p {
    margin-bottom: 1rem;
    color: var(--muted-foreground);
    line-height: 1.5;
    font-size: 1rem;
    font-weight: 200;
  }

  .z1jkx2tovelt a {
    color: var(--button-bg);
    text-decoration: underline;
  }

  .z1jkx2tovelt a:hover {
    opacity: 0.8;
  }

  /* Внутрішня перелінковка — кольором заголовків */
  .z1jkx2tovelt a[href^="/"],
  .z1jkx2tovelt a[href^="#"] {
    color: var(--primary);
  }

  .z1jkx2tovelt img {
    display: block;
    max-width: 100%;
    height: auto;
    object-fit: contain;
    border-radius: 0.5rem;
  }

  .z1jkx2tovelt ul, .z1jkx2tovelt ol {
    margin: 1rem 0;
    padding-left: 1.25rem;
    color: var(--muted-foreground);
  }

  .z1jkx2tovelt table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    margin: 1rem 0;
    background: var(--background);
    border-radius: 10px;
    overflow: hidden;
  }

  .z1jkx2tovelt thead th {
    background: var(--secondary);
    color: var(--primary);
    text-align: left;
    font-weight: 700;
    font-size: 1rem;
    line-height: 1.4;
    padding: 1rem;
  }

  .z1jkx2tovelt tbody td {
    color: var(--muted-foreground);
    font-size: 1.05rem;
    line-height: 1.45;
    padding: 0.95rem 1rem;
    vertical-align: top;
    transition: background-color 0.2s ease;
  }

  .z1jkx2tovelt thead tr {
    border-bottom: 1px solid var(--border);
  }

  .z1jkx2tovelt tbody tr:not(:last-child) td {
    border-bottom: 1px solid var(--border);
  }

  .z1jkx2tovelt tbody tr:hover td {
    background: var(--secondary);
    box-shadow: inset 0 0 0 9999px rgba(255, 255, 255, 0.06);
    color: var(--foreground);
  }

 

  .z1jkx2tovelt li {
    margin-bottom: 0.25rem;
  }

  .z1jkx2tovelt blockquote {
    border-left: 4px solid var(--primary);
    padding-left: 1.5rem;
    margin: 1.5rem 0;
    font-style: italic;
    color: var(--muted-foreground);
  }
  .iaukrv4q1mv6 {
    padding: 0 0 4rem 0;
    background: var(--background);
  }
  .iaukrv4q1mv6 .z1jkx2tovelt{
    line-height: unset;
  } 
  
  .alx3t85z2co6 {
    line-height: 1.25;
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    text-align: center;
  }
  
  .picynfoqrvjh {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .i5cpncphsm7w {
    background: var(--card);
    border-radius: 1.75rem;
    padding: 1rem;
    cursor: pointer;
    box-shadow: 0 0 5px var(--primary);
    transition: all 0.3s ease;
  }
  
  .e3m0meg56g8i {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: background 0.3s ease;
  }
  
  .e3m0meg56g8i:hover {
    background-color: var(--secondary);
  }
  
  .ro3654rirrq0 {
    padding: 0; 
    color: var(--muted-foreground);
    line-height: 1.6;
    height: 0;
    overflow: hidden;
    opacity: 0;
    transition: height 0.3s ease-out, opacity 0.3s ease-out;
    max-height: 1000px; 
  }
  
  .ro3654rirrq0.slvyh80odrks {
    height: auto;
    opacity: 1;
  }
  
  .guyamxj1lzs1 {
    display: flex;
    margin-left: 1rem;
    transition: transform 0.3s ease;
  }
  
  .guyamxj1lzs1 svg {
    transition: transform 0.3s ease;
  }
  
  
  
  .guyamxj1lzs1.slvyh80odrks {
    transform: rotate(180deg); 
  }


  /* Footer */
  .d7dujkl8b6he {
    background: var(--secondary);
    border-top: 1px solid var(--border);
    padding: 2rem 0 7rem 0;
  }

  .bkjvjkq2gjpq {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .gwtsqiiqbpbt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .opqwveww7ay3 {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .qswcm4vkia0a {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  .riiam495dy19 {
    display: flex;
    align-items: center;
    line-height: 0;
    transition: opacity 0.2s ease;
  }

  .riiam495dy19:hover {
    opacity: 0.8;
  }

  .sbo9lteuby0s {
    display: block;
    max-width: 160px;
    max-height: 42px;
    object-fit: contain;
  }

  .g051qc98f2fc {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    border: 2px solid hsl(0 84% 60%);
    color: hsl(0 84% 60%);
    font-weight: 700;
    font-size: 0.875rem;
  }

  .axf9zfdjtsb5 {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .eb7jmwfq7tc4 {
    color: var(--muted-foreground);
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.3s;
  }

  .eb7jmwfq7tc4:hover {
    color: var(--primary);
  }
  
  .weh4pea4b8oe {
    position: relative;
    list-style-type: none;
  }

  .wi4bq8qbsxj1 {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--secondary);
    
    border-radius: 8px;
    padding: 0.5rem 0;
    min-width: 160px;
    z-index: 1000;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .weh4pea4b8oe:hover .wi4bq8qbsxj1 {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .wi4bq8qbsxj1 a {
    display: block;
    color: var(--muted-foreground);
    text-decoration: none;
    padding: 0.5rem 1rem;
    transition: all 0.3s;
    white-space: nowrap;
  }

  .wi4bq8qbsxj1 a:hover {
    background: var(--accent);
    color: var(--primary);
  }

  .kohatpat9onv {
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .m7uadxue7rc0 {
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  /* Bonus Popup */
  .eiy6yz1jo87p {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 50;
    background: var(--card);
    border-top: 1px solid hsla(var(--primary), 0.3);
    box-shadow: 0 -2px 15px var(--primary);
    animation: slideUp 0.3s ease-out;
  }

  .eiy6yz1jo87p.e166cqe6j872 {
    display: none;
  }

  @keyframes slideUp {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }

  .wtddchfgl3tf {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    gap: 1rem;
  }

  .d0u0o5wjgbni {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--primary);
    flex: 1;
    text-align: center;
  }

  .umznmyh4qgh2 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .ay2nc3dcnwsb {
    padding: 0.25rem;
    color: var(--muted-foreground);
    background: transparent;
    border: none;
    cursor: pointer;
    transition: color 0.3s;
  }

  .ay2nc3dcnwsb:hover {
    color: var(--foreground);
  }

  /* Responsive */
  /* Tablets: slots 2 per row instead of 3+1 */
  @media (max-width: 1100px) {
    .ev1v59gl1t2o { grid-template-columns: repeat(2, 1fr); }
  }

  /* Mobile: side paddings halved */
  @media (max-width: 768px) {
    .o4mre23llt4n { padding: 0 0.5rem; }
    .ev1v59gl1t2o, .j2ue92wog6l2, .z1jkx2tovelt { padding: 0 1rem; }
    .cwtws8hunnaq { padding: 1.5rem 0.75rem; }
    .ughd6vcxjjj4 { left: -0.5rem; }
    .m2u9utmsam1b { right: -0.5rem; }
    .ufbdesorr8jc { display: none; } /* cards stack, all shown */
  }

  /* Desktop: show only the current slider window */
  @media (min-width: 769px) {
    .fwm2noqpmokz { display: none !important; }
  }

  @media (max-width: 768px) {
    html,
    body {
      overflow-x: hidden;
    }

    .y4samzhst1mb {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      backdrop-filter: none;
      z-index: 6000;
    }

    .y4samzhst1mb + * {
      margin-top: 150px;
    }

    .bei7pd35og8s {
      position: relative;
      flex-direction: column;
      justify-content: center;
      gap: 0.75rem;
      padding: 1rem 3.25rem 1rem;
    }

    .bei7pd35og8s .mzm8hrs5tmhl {
      justify-content: center;
    }

    .m2zlg9dp7gb4 {
      justify-content: center;
      flex-wrap: wrap;
      order: 2;
    }

    .hen2ql6viq69 {
      display: flex;
      position: absolute;
      top: 1rem;
      right: 0;
      z-index: 1001;
    }

    .h82bk3n66uku {
      position: fixed;
      top: 0;
      right: -100%;
      bottom: 0;
      width: min(82vw, 320px);
      height: 100vh;
      min-height: 100dvh;
      max-height: 100dvh;
      padding: 4.5rem 1.25rem 1.25rem;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      border-left: 1px solid var(--border);
      box-shadow: -18px 0 40px rgba(0, 0, 0, 0.35);
      transition: right 0.25s ease;
      z-index: 5000;
      isolation: isolate;
      overflow-y: auto;
    }

    .h82bk3n66uku::before {
      content: '';
      position: absolute;
      inset: 0;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      z-index: -1;
    }

    .h82bk3n66uku.slvyh80odrks {
      right: 0;
    }

    .hlxzfovpqkgj {
      display: flex;
      position: absolute;
      top: 1rem;
      right: 1rem;
    }

    .am3ihg9az7rh {
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-start;
      gap: 1rem;
      overflow: visible;
      position: relative;
      z-index: 1;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
    }

    .uxewmurpz83d {
      width: 100%;
    }

    .htmg4cmjlw8m {
      width: 100%;
      font-size: 1.05rem;
    }

    .p54ygu8hwwap {
      position: static;
      min-width: 0;
      margin-top: 0.5rem;
      padding: 0 0 0 1rem;
      background: transparent;
      border: 0;
      border-radius: 0;
      box-shadow: none;
      opacity: 1;
      visibility: visible;
      transform: none;
    }

    .dqmpcdyg1tl8 {
      font-size: 2.5rem;
    }

    .vfu8sjze8is5 {
      padding: 2rem 1rem;
    }

    .ev1v59gl1t2o {
      grid-template-columns: repeat(2, 1fr);
    }

    .j2ue92wog6l2 {
      grid-template-columns: 1fr;
    }
    .h8eiwwvhlqyo {
      min-height: 220px;
      border-radius: 0.75rem;
    }
    .nor4kyczkkeg {
      border-radius: 0.75rem 0.75rem 0 0;
    }
    .s6ttsk92ibrl {
      border-radius: 0 0 0.75rem 0.75rem;
    }
    .wtddchfgl3tf{
      padding: 1rem 0;
    }
    .wtddchfgl3tf .sa1ztx6x1jdy{
      height: 30px;
    }
    .d0u0o5wjgbni {
      font-size: 0.775rem;
    }
    .wtddchfgl3tf .qzue1rxn7kae{
      font-size: 0.75rem;
    } 
    
      .z1jkx2tovelt table {
    overflow-x: auto;
    white-space: nowrap;
    display: block;
    text-align:left;
  }
  .z1jkx2tovelt td, .z1jkx2tovelt th {
    width: 1%;
  }

    .m2zlg9dp7gb4 .qzue1rxn7kae {
      padding: 0.375rem 1rem;
      font-size: 0.875rem;
    }

    .z1jkx2tovelt {
      font-size: 1rem;
    }

    .z1jkx2tovelt img {
      float: none !important;
      margin: 1.25rem auto !important;
      max-width: 100%;
      height: auto;
    }

    .picynfoqrvjh, .dm19ckgwvks9{
      width: 100%;
    }
    .iaukrv4q1mv6 .o4mre23llt4n{
      flex-direction: column;
    }
  }
`;
export async function getStaticProps() {
  const data = require('../data.json')
  const logoSize = await getImageSize(data.logo, data)
  return { props: { logoSize } }
}

export default function TupchiyTemplate({ logoSize = null }: { logoSize?: ImageSize | null }) {
  const data: CasinoData = require('../data.json')
  const htmlHeadContent = data.html_head || data.htmlHead || '';
  const extractMetaDescription = (html: string): string => {
    if (!html) return ''
    const descriptionMatch =
        html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
        html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)
    return descriptionMatch?.[1]?.trim() || ''
  }
  const pageSeoDescription = data.seoDescription || data.seo_description || ''
  const pageSeoTitle = data.seoTitle || data.seo_title || ''
  const metaDescription = pageSeoDescription || extractMetaDescription(htmlHeadContent)

  // Функція для парсингу htmlHeadContent
  const renderHeadTags = (html: string) => {
    const normalizeAttributeName = (name: string) => {
      if (name === 'charset') return 'charSet'
      if (name === 'http-equiv') return 'httpEquiv'
      if (name === 'crossorigin') return 'crossOrigin'
      return name
    }

    const parseAttributes = (source: string) => {
      const attrs: Record<string, string | boolean> = {}
      const attrRegex = /([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
      let match: RegExpExecArray | null

      while ((match = attrRegex.exec(source)) !== null) {
        const name = normalizeAttributeName(match[1].toLowerCase())
        attrs[name] = match[2] ?? match[3] ?? match[4] ?? true
      }

      return attrs
    }

    const tags: React.ReactNode[] = []
    const tagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>|<(meta|link)\b([^>]*)\/?>/gi
    let match: RegExpExecArray | null

    while ((match = tagRegex.exec(html)) !== null) {
      const isScript = match[1] !== undefined
      const tagName = isScript ? 'script' : match[3]?.toLowerCase()
      const attrs = parseAttributes(isScript ? match[1] : match[4])
      const key = tags.length

      if (tagName === 'meta') {
        const metaName = typeof attrs.name === 'string' ? attrs.name.toLowerCase() : ''
        if (metaName === 'description') continue
        tags.push(<meta key={key} {...attrs} />)
      }

      if (tagName === 'link') {
        tags.push(<link key={key} {...attrs} />)
      }

      if (tagName === 'script') {
        tags.push(
            <script
                key={key}
                {...attrs}
                dangerouslySetInnerHTML={{ __html: match[2] || '' }}
            />
        )
      }
    }

    return tags
  };
  const [slotStartIndex, setSlotStartIndex] = useState(0)
  const [bonusStartIndex, setBonusStartIndex] = useState(0)
  const [showPopup, setShowPopup] = useState(false)
  const [isPopupDismissed, setIsPopupDismissed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Отримуємо кольори з data або використовуємо дефолтні
  const mainBackground = data.main_background || '#1a202c' // default dark blue
  const secondaryBackground = data.secondary_background || '#2d3748' // default darker blue
  const buttonBackground = data.button_background || '#f59e0b' // default amber
  const ctaBackground = data.cta_background || buttonBackground
  const buttonText = data.button_text || '#1a202c' // default dark
  const buttonTextColor = data.button_text_color || data.button_text || '#1a202c'
  const textColor = data.text_color || '#f7fafc' // default light
  const colorHighlightText = data.color_highlight_text || '#f59e0b'
  const colorMainBtnText = data.color_main_btn_text || 'fff'


  // Функція для заміни змінних у content
  const replaceVariables = (content: string): string => {
    if (!content) return content

    let result = content
    const variableRegex = /\{\{([^}]+)\}\}/g

    result = result.replace(variableRegex, (match, variableName) => {
      const trimmedName = variableName.trim()
      if (data[trimmedName] !== undefined && data[trimmedName] !== null) {
        return String(data[trimmedName])
      }
      return match
    })

    return result
  }

  const processedContent = data.content ? replaceVariables(data.content) : ''

  const siteName = data.site_name || data.name || 'LuckySpin'
  const heroTitle = data.hero_title || 'Get 200% Bonus'
  const heroSubtitle = data.hero_subtitle || 'Up to €1,000 + 100 Free Spins'
  const dataHeroBadge = Object.prototype.hasOwnProperty.call(data, 'heroBadge') ? data.heroBadge : data.hero_badge
  const heroBadge = typeof dataHeroBadge === 'string' ? dataHeroBadge.trim() : ''
  const ctaText = data.cta_text || 'Play Now'
  const popupText = data.popup_text || '🎁 Welcome Bonus: 100% up to $500 + 200 Free Spins!'
  // New variable
  const normalizeUrl = (url?: string) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `https://${url}`
  }
  const urlSite = data.url || '/'
  const year = new Date().getFullYear();
  const faqTitle = data.faq_title
  const faqs = Array.isArray(data.FAQ) ? data.FAQ : []
  const loginText = data.login_text
  const registerText = data.register_text
  const slotsTitle = data.slots_title
  const bonusTitle = data.bonus_title
  const getBonusBtn = data.get_bonus_btn_text || 'Get Bonus'
  const redirectLink = data.redirect_link || ''



  // Генеруємо динамічні стилі з кольорами
  const dynamicStyles = `
    :root {
      --background: ${mainBackground};
      --foreground: ${textColor};
      --card: ${secondaryBackground};
      --primary: ${colorHighlightText};
      --primary-foreground: ${buttonText};
      --secondary: ${secondaryBackground};
      --muted: ${mainBackground};
      --muted-foreground: ${textColor}cc; /* with opacity */
      --border: ${colorHighlightText}33; /* with opacity */
      --radius: 0.5rem;
      --button-bg: ${buttonBackground};
      --cta-bg: ${ctaBackground};
      --button-text: ${buttonText};
      --button-text-color: ${buttonTextColor};
      --color-main-btn: ${colorMainBtnText};
    }
  `;

  // Mock slots data if not provided
  const slots = Array.isArray(data.Slots) && data.Slots.length > 0
      ? data.Slots
      : Array.isArray(data.slots) ? data.slots : []

  const dataBonusFallbacks = Array.isArray(data.bonuses) ? data.bonuses : []
  const bonuses = Array.isArray(data.Bonuses) && data.Bonuses.length > 0
      ? data.Bonuses
      : dataBonusFallbacks

  useEffect(() => {
    const handleScroll = () => {
      if (!isPopupDismissed && window.scrollY > window.innerHeight * 0.5) {
        setShowPopup(true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isPopupDismissed])


  const visibleSlots = 5
  const visibleBonuses = 5

  const handleSlotPrev = () => {
    setSlotStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleSlotNext = () => {
    setSlotStartIndex((prev) => Math.min(slots.length - visibleSlots, prev + 1))
  }

  const handleBonusPrev = () => {
    setBonusStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleBonusNext = () => {
    setBonusStartIndex((prev) => Math.min(bonuses.length - visibleBonuses, prev + 1))
  }

  const getLogoUrl = (slot: Slot) => {
    if (!slot.logo) return ''
    if (typeof slot.logo === 'string') return slot.logo
    if (Array.isArray(slot.logo) && slot.logo.length > 0) return slot.logo[0].url || ''
    if (typeof slot.logo === 'object' && 'url' in slot.logo) return slot.logo.url || ''
    return ''
  }
  const getMediaUrl = (media?: MediaFile | MediaFile[] | string) => {
    if (!media) return ''
    if (typeof media === 'string') return media
    if (Array.isArray(media) && media.length > 0) return media[0].url || ''
    if (typeof media === 'object' && 'url' in media) return media.url || ''
    return ''
  }
  const getMediaAlt = (media?: MediaFile | MediaFile[] | string | null, fallback = '') => {
    if (!media) return fallback
    if (typeof media === 'string') return fallback
    if (Array.isArray(media)) return getMediaAlt(media[0], fallback)
    return media.alt || media.alternativeText || media.name || fallback
  }

  const getSlotDisplayName = (slot: Slot, fallbackIndex: number) => {
    const rawName = slot.logo_alt || slot.Name || slot.name || `Slot ${fallbackIndex + 1}`
    const trimmedName = rawName.trim()
    return trimmedName ? `${trimmedName.charAt(0).toUpperCase()}${trimmedName.slice(1)}` : `Slot ${fallbackIndex + 1}`
  }
  const footerImages = (Array.isArray(data.footer_images) ? data.footer_images : data.footerImages || [])
      .map((item, index) => ({
        ...item,
        imageUrl: getMediaUrl(item.image || undefined),
        imageAlt: item.alt || item.image_alt || getMediaAlt(item.image || undefined, `Footer certification ${index + 1}`),
      }))
      .filter((item) => item.imageUrl)

    const backgroundImage = getMediaUrl(data.main_background_img);




  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{pageSeoTitle || data.site_name || data.name}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
        <meta
            name="robots"
            content={data.allow_indexing ? 'index,follow' : 'noindex,nofollow'}
        />

        {/* Вставка всіх тегів з html_head */}
        {htmlHeadContent && renderHeadTags(htmlHeadContent)}
        {renderSeoMarkup({
          data,
          isHomepage: true,
          title: pageSeoTitle || data.site_name || data.name,
          description: metaDescription,
          h1: heroTitle,
          logoSize,
          lang: data.language_code,
          image: data.main_background_img || data.heroImage || data.hero_image,
          htmlHead: htmlHeadContent,
          faqs,
          faqSchema: Boolean(data.faq_schema),
        })}
      </Head>


      <style dangerouslySetInnerHTML={{ __html: dynamicStyles }} />
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div>
        {/* Header */}
        <header className="y4samzhst1mb">
          <div className="o4mre23llt4n">
            <div className="bei7pd35og8s">
              <div className="mzm8hrs5tmhl">
                <a href={normalizeUrl(urlSite)}>
                  <img src={getMediaUrl(data.logo)} alt={getMediaAlt(data.logo, siteName)} className="sa1ztx6x1jdy"/>
                </a>
              </div>
              <nav className={`h82bk3n66uku ${isMobileMenuOpen ? 'slvyh80odrks' : ''}`}>
                <button
                    type="button"
                    className="hlxzfovpqkgj"
                    aria-label="Close menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                >
                  <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <ul className="am3ihg9az7rh">
                  {data.header_menu && data.header_menu.length > 0 ? (
                      data.header_menu.map((item, index) => (
                          <li key={item.id || index} className="uxewmurpz83d">
                            <a
                                href={item.link && item.link.trim() ? item.link : redirectLink}
                                className="htmg4cmjlw8m"
                            >
                              {item.label}
                              {item.submenu && item.submenu.length > 0 && (
                                  <span className="j5skitkeoa0w">▼</span>
                              )}
                            </a>
                            {item.submenu && item.submenu.length > 0 && (
                                <div className="p54ygu8hwwap">
                                  {item.submenu.map((subitem, subindex) => (
                                      <a
                                          key={subitem.id || subindex}
                                          href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                                      >
                                        {subitem.label}
                                      </a>
                                  ))}
                                </div>
                            )}
                          </li>
                      ))
                  ) : (
                      <>
                        <li><a href="#home" className="htmg4cmjlw8m">Home</a></li>
                        <li><a href="#slots" className="htmg4cmjlw8m">Slots</a></li>
                        <li><a href="#bonuses" className="htmg4cmjlw8m">Bonuses</a></li>
                      </>
                  )}
                </ul>
              </nav>
              <div className="m2zlg9dp7gb4">
                {loginText && (
                    <button
                        className="qzue1rxn7kae d0j40zqsalph"
                        onClick={() => {
                          const link = redirectLink ? redirectLink : '/';
                          window.location.href = link;
                        }}
                    >
                      {loginText}
                    </button>
                )}

                {registerText && (
                    <button
                        className="qzue1rxn7kae dr7wl3x53obw"
                        onClick={() => {
                          const link = redirectLink ? redirectLink : '/';
                          window.location.href = link;
                        }}
                    >
                      {registerText}
                    </button>
                )}
              </div>
              <button
                  type="button"
                  className="hen2ql6viq69"
                  aria-label="Open menu"
                  aria-expanded={isMobileMenuOpen}
                  onClick={() => setIsMobileMenuOpen(true)}
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main>
        {/* Hero Banner */}
        <section
            id="home"
            className="vfu8sjze8is5"
            style={{
              backgroundImage: backgroundImage
                  ? `url(${backgroundImage})`
                  : `linear-gradient(135deg, var(--secondary) 0%, var(--background) 100%)`,
            }}
        >
          <div className="v7rq1jnl8o5m"></div>
          <div className="p9f3mjedhn94"></div>
          <div className="n562x8b3gmhn"></div>
          <div className="o4mre23llt4n">
            <div className="a06gt2hhnqlm">
              {heroBadge && <span className="vacqbc260uan">{heroBadge}</span>}
              <div className="cwtws8hunnaq">
                <h1 className="dqmpcdyg1tl8">
                  <span className="rj0hkxv7c7t3">{heroTitle}</span>
                </h1>
                <p className="ew5xh6ryylf1">{heroSubtitle}</p>
                <p className="n6ixhkhhmi6g">
                  {data.tagline || 'Start your winning journey today with the best welcome offer in online gaming!'}
                </p>
              </div>
              <button
                  className="qzue1rxn7kae dr7wl3x53obw ofexk5wqq0q0 wv4brqar1cz6 c2kkxodmervq"
                  onClick={() => {
                    const link = redirectLink ? redirectLink : '/';
                    window.location.href = link;
                  }}
              >
                {ctaText}
              </button>
            </div>
          </div>
        </section>

        {/* Slots Section */}
        {slots.length > 0 && (
            <section id="slots" className="fgc4f4lzgizm">
              <div className="o4mre23llt4n">
                {slotsTitle && (
                    <h2 className="dm19ckgwvks9">
                      {slotsTitle}
                    </h2>
                )}
                <div className="x2jpksp02anb">
                  {slots.length > visibleSlots && (
                  <button
                      onClick={handleSlotPrev}
                      disabled={slotStartIndex === 0}
                      className="ufbdesorr8jc ughd6vcxjjj4"
                  >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  )}

                  <div className="ev1v59gl1t2o">
                    {slots.map((slot, slotIndex) => {
                      const index = slotIndex
                      const isSlotHidden = slotIndex < slotStartIndex || slotIndex >= slotStartIndex + visibleSlots
                      const logoUrl = getLogoUrl(slot)
                      const slotName = getSlotDisplayName(slot, slotIndex)
                      return (
                          <div key={slot.id || index} className={`a3di8seck1ri${isSlotHidden ? ' fwm2noqpmokz' : ''}`}>
                            {logoUrl ? (
                                <img src={logoUrl} alt={slot.logo_alt || getMediaAlt(slot.logo, slotName)} className="qbrnn61wfmbh" />
                            ) : (
                                <div className="qbrnn61wfmbh" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                                  🎰
                                </div>
                            )}
                            <div className="dxze9icd22is">
                              <div className="p719fs32qy29">
                                <span className="okxb8z3k7ssy">{slotName}</span>
                                <button className="qzue1rxn7kae dr7wl3x53obw qoexufw2pt4h" aria-label="Play" onClick={() => slot.link && (window.location.href = slot.link)}>
                                  ▶️
                                </button>
                              </div>
                            </div>
                          </div>
                      )
                    })}
                  </div>

                  {slots.length > visibleSlots && (
                  <button
                      onClick={handleSlotNext}
                      disabled={slotStartIndex >= slots.length - visibleSlots}
                      className="ufbdesorr8jc m2u9utmsam1b"
                  >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  )}
                </div>
              </div>
            </section>
        )}

        {/* Bonuses Section */}
        {bonuses.length > 0 && (
        <section id="bonuses" className="p7qedap5atgr">
          <div className="o4mre23llt4n">
            {bonusTitle && (
            <h2 className="dm19ckgwvks9">
              {bonusTitle}
            </h2>
            )}
            <div className="x2jpksp02anb">
              {bonuses.length > visibleBonuses && (
              <button
                onClick={handleBonusPrev}
                disabled={bonusStartIndex === 0}
                className="ufbdesorr8jc ughd6vcxjjj4"
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              )}

              <div className="j2ue92wog6l2">
                {bonuses.map((bonus, bonusIndex) => {
                  const index = bonusIndex
                  const isBonusHidden = bonusIndex < bonusStartIndex || bonusIndex >= bonusStartIndex + visibleBonuses
                  const fallbackBonus = dataBonusFallbacks[bonusIndex]
                  const bonusLogo = getMediaUrl(bonus.logo)
                  const bonusName = bonus.Name || bonus.name || fallbackBonus?.Name || fallbackBonus?.name || `Bonus ${bonusIndex + 1}`

                  return (
                      <div key={bonus.id || index} className={`h8eiwwvhlqyo${isBonusHidden ? ' fwm2noqpmokz' : ''}`}>
                        <div className="nor4kyczkkeg">
                          {bonusLogo ? (
                              <img
                                  src={bonusLogo}
                                  alt={bonus.logo_alt || getMediaAlt(bonus.logo, bonusName)}

                              />
                          ) : (
                              <svg className="pqwwcpjmhi3z" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                              </svg>
                          )}
                        </div>

                        <div className="s6ttsk92ibrl">
                          <h3 className="iqslrabiay15">{bonusName}</h3>

                          <button
                              className="qzue1rxn7kae dr7wl3x53obw"
                              style={{ width: '100%', padding: '0.5rem' }}
                              onClick={() => bonus.link && (window.location.href = bonus.link)}
                          >
                            {getBonusBtn}
                          </button>
                        </div>
                      </div>
                  )
                })}
              </div>

              {bonuses.length > visibleBonuses && (
              <button
                onClick={handleBonusNext}
                disabled={bonusStartIndex >= bonuses.length - visibleBonuses}
                className="ufbdesorr8jc m2u9utmsam1b"
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Custom Content Section */}
        {processedContent && (
          <section className="sc7370g86y91">
            <div className="o4mre23llt4n">
              <div className="z1jkx2tovelt" dangerouslySetInnerHTML={{ __html: wrapH2Sections(cleanInternalLinks(processedContent, data.url || data.name)) }} />
            </div>
          </section>
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
            <section id="faq" className="iaukrv4q1mv6">
              <div className="o4mre23llt4n">
                <div className="z1jkx2tovelt">
                  <h2 className="alx3t85z2co6">{faqTitle}</h2>
                  <div className="picynfoqrvjh">
                    {faqs.map((item, index) => {
                      const [isOpen, setIsOpen] = useState(false);
                      const toggleAnswer = () => {
                        setIsOpen(!isOpen);
                      };

                      return (
                          <div key={item.id || index} className="i5cpncphsm7w">
                            <div className="e3m0meg56g8i" onClick={toggleAnswer}>
                              {item.question}
                              <span className={`guyamxj1lzs1 ${isOpen ? 'slvyh80odrks' : ''}`}>
                    {isOpen ? (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="a5hn7ov45nkw ww0znygenurc tgh32ov60k8u hdwzgrwvjy7w htmwf6cm39tt masax7ixhhr9 oara524qyhmn"
                        >
                          <path d="m6 9 6 6 6-6"></path>
                        </svg>
                    ) : (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="a5hn7ov45nkw ww0znygenurc tgh32ov60k8u hdwzgrwvjy7w htmwf6cm39tt masax7ixhhr9 oara524qyhmn"
                        >
                          <path d="m6 9 6 6 6-6"></path>
                        </svg>
                    )}
                  </span>
                            </div>
                            <div className={`ro3654rirrq0 ${isOpen ? 'slvyh80odrks' : ''}`}>{item.answer}</div>
                          </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
        )}

        </main>

        {/* Footer */}
        <footer className="d7dujkl8b6he">
          <div className="o4mre23llt4n">
            <div className="bkjvjkq2gjpq">
              <div className="gwtsqiiqbpbt">
                <div className="mzm8hrs5tmhl">
                  <a href={normalizeUrl(urlSite)}>
                    <img src={getMediaUrl(data.logo)} alt={getMediaAlt(data.logo, siteName)} className="sa1ztx6x1jdy"/>
                  </a>
                </div>

                <div className="opqwveww7ay3">
                  {footerImages.length > 0 ? (
                      footerImages.map((item, index) => (
                          <a
                              key={item.id || index}
                              href={item.link || '#'}
                              className="riiam495dy19"
                              target="_blank"
                              rel="nofollow"
                          >
                            <img
                                src={item.imageUrl}
                                alt={item.imageAlt}
                                className="sbo9lteuby0s"
                            />
                          </a>
                      ))
                  ) : (
                      <>
                        <div className="qswcm4vkia0a">
                          <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                          <span>FairPlay</span>
                        </div>
                        <div className="g051qc98f2fc">18+</div>
                      </>
                  )}
                </div>

                <div className="axf9zfdjtsb5">
                  {data.footer_menu && data.footer_menu.length > 0 && (
                      data.footer_menu.map((item, index) => (
                          <div key={item.id || index} className="weh4pea4b8oe">
                            <a
                                href={item.link && item.link.trim() ? item.link : redirectLink}
                                className="eb7jmwfq7tc4"
                            >
                              {item.label}
                            </a>
                            {item.submenu && item.submenu.length > 0 && (
                                <div className="wi4bq8qbsxj1">
                                  {item.submenu.map((subitem, subindex) => (
                                      <a
                                          key={subitem.id || subindex}
                                          href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                                      >
                                        {subitem.label}
                                      </a>
                                  ))}
                                </div>
                            )}
                          </div>
                      ))
                  )}
                </div>
              </div>

              <div className="kohatpat9onv">
                <p className="m7uadxue7rc0">
                  {data.footer_text ||
                      `© ${year}. All rights reserved. ${siteName} Casino.`}
                </p>
              </div>
            </div>
          </div>
        </footer>

        {/* Bonus Popup */}
        <div className={`eiy6yz1jo87p ${showPopup ? '' : 'e166cqe6j872'}`}>
          <div className="o4mre23llt4n">
            <div className="wtddchfgl3tf">
              {getMediaUrl(data.popup_logo) && (
                  <div className="mzm8hrs5tmhl">
                    <img
                        src={getMediaUrl(data.popup_logo)}
                        alt={getMediaAlt(data.popup_logo, 'Logo')}
                        className="sa1ztx6x1jdy"
                    />
                  </div>
              )}
              <div className="d0u0o5wjgbni">{popupText}</div>

              <div className="umznmyh4qgh2">
                <button
                    className="qzue1rxn7kae dr7wl3x53obw c2kkxodmervq"
                    onClick={() => {
                      const link = redirectLink ? redirectLink : '/';
                      window.location.href = link;
                    }}
                >
                  {getBonusBtn}
                </button>
                <button
                    className="ay2nc3dcnwsb"
                    onClick={() => {
                      setShowPopup(false)
                      setIsPopupDismissed(true)
                    }}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
