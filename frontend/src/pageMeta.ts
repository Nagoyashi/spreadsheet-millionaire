import { DEFAULT_PUBLISHED_CALCULATORS } from './calculators/registry'

// Title and description of every public page: the single source for the browser
// tab, search results, link previews and the sitemap. Listing a page here also
// makes the build write real HTML for it (vite-plugins/prerender.ts). Everything
// else (login, settings, trackers) gets the empty page shell and stays out of
// search engines.

export const SITE_NAME = 'SpreadsheetMillionaire'
export const SITE_ORIGIN = 'https://www.spreadsheetmillionaire.com'

interface PageMeta {
  title: string
  description: string
}

interface Calculator {
  type: string
  label: string
  description: string
}

const withSite = (title: string) => `${title} — ${SITE_NAME}`

// People search for "compound interest calculator", while the app's short label is
// just "Compound Interest". These are the names where "<label> Calculator" reads wrong.
const SEARCH_NAMES: Record<string, string> = {
  sankey: 'Cash Flow Sankey Diagram Maker',
}

export function calculatorTitle({ type, label }: Pick<Calculator, 'type' | 'label'>) {
  return withSite(
    SEARCH_NAMES[type] ?? (label.endsWith('Calculator') ? label : `${label} Calculator`)
  )
}

const CALCULATOR_PAGES = Object.fromEntries(
  (DEFAULT_PUBLISHED_CALCULATORS as Calculator[]).map((calc): [string, PageMeta] => [
    `/app/calculator/${calc.type}`,
    { title: calculatorTitle(calc), description: `${calc.description} Free, no account needed.` },
  ])
)

const PAGES = {
  '/': {
    title: `${SITE_NAME} — Keep your spreadsheet. See where you stand.`,
    description:
      'Open the Excel or CSV file you already keep and see your net worth. The file stays on your device and you need no account. Plus free calculators for FIRE, compound interest and debt.',
  },
  '/app': {
    title: withSite('Free personal finance calculators'),
    description:
      'Free calculators for financial independence, compound interest, mortgages, debt payoff and more. Use them with your own numbers, no account needed.',
  },
  '/app/net-worth/spreadsheet': {
    title: withSite('Net worth from your Excel spreadsheet'),
    description:
      'Open your own Excel or CSV file, or paste cells from Google Sheets, and see your net worth. The file is read on your device and is not uploaded.',
  },
  '/privacy': {
    title: withSite('Privacy Policy'),
    description: `What ${SITE_NAME} stores, what stays in your browser, and how to export or delete your data.`,
  },
  '/terms': {
    title: withSite('Terms of Service'),
    description: `The terms for using ${SITE_NAME}. The results are estimates, not financial advice.`,
  },
  '/imprint': {
    title: withSite('Imprint'),
    description: `Who runs ${SITE_NAME} and how to get in touch.`,
  },
} satisfies Record<string, PageMeta>

export const PUBLIC_PAGES: Record<string, PageMeta> = { ...PAGES, ...CALCULATOR_PAGES }

export const pageTitle = (path: keyof typeof PAGES) => PAGES[path].title

/** Pages that render different markup on phones (useIsPhone), not just other CSS. */
export const hasPhoneLayout = (path: string) =>
  path === '/app' || path.startsWith('/app/calculator/')

/** The path without a trailing slash, which is how pages are listed above. */
export const normalizePath = (pathname: string) => pathname.replace(/(.)\/+$/, '$1')

/** The one address a public page should be found and shared under. */
export function canonicalUrl(pathname: string): string | null {
  const path = normalizePath(pathname)
  return path in PUBLIC_PAGES ? SITE_ORIGIN + path : null
}
