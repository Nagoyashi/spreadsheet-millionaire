import { afterEach, describe, expect, it } from 'vitest'
import { publicHead, sitemap } from '../vite-plugins/prerender'
import vercel from '../vercel.json'
import appSource from './App.jsx?raw'
import { canonicalUrl, PUBLIC_PAGES } from './pageMeta'

describe('public pages', () => {
  afterEach(() => document.head.replaceChildren())

  it('have distinct titles and descriptions that fit a search result', () => {
    const pages = Object.values(PUBLIC_PAGES)
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length)
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length)
    for (const { description } of pages) expect(description.length).toBeLessThanOrEqual(200)
  })

  it('name calculators the way people search for them', () => {
    const title = (type: string) => PUBLIC_PAGES[`/app/calculator/${type}`]?.title
    expect(title('compound')).toBe('Compound Interest Calculator — SpreadsheetMillionaire')
    expect(title('fire')).toBe('FIRE Calculator — SpreadsheetMillionaire')
    expect(title('sankey')).toBe('Cash Flow Sankey Diagram Maker — SpreadsheetMillionaire')
  })

  it('have one address each, and other pages have none', () => {
    expect(canonicalUrl('/privacy/')).toBe('https://www.spreadsheetmillionaire.com/privacy')
    expect(canonicalUrl('/')).toBe('https://www.spreadsheetmillionaire.com/')
    expect(canonicalUrl('/app/settings')).toBeNull()
  })

  it('escape their text in the head', () => {
    const head = publicHead('/x', { title: 'A & "B"', description: '<b>' }, 'https://e.org', 'S')
    expect(head).toContain('<title>A &amp; &quot;B&quot;</title>')
    expect(head).toContain('content="&lt;b&gt;"')
  })

  it('are listed in the sitemap', () => {
    expect(sitemap(['/', '/privacy'], 'https://e.org')).toContain(
      '<loc>https://e.org/privacy</loc>'
    )
  })
})

// Vercel answers 404 for anything that is neither a built file nor rewritten, so a
// route added to App.jsx alone would work in development and be missing live.
it('serves every route of the app', () => {
  const served = vercel.rewrites.map(
    ({ source }) =>
      new RegExp(`^${source.replace(/\/:\w+\*/g, '(/.*)?').replace(/:\w+/g, '[^/]+')}$`)
  )
  const routes = [...appSource.matchAll(/path="([^"*]+)"/g)].map((match) => match[1] ?? '')
  expect(routes.length).toBeGreaterThan(15)
  const missing = routes.filter(
    (route) => !(route in PUBLIC_PAGES) && !served.some((pattern) => pattern.test(route))
  )
  expect(missing).toEqual([])
})
