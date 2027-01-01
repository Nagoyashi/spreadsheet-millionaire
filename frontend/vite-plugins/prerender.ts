/// <reference types="node" />
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build, type Plugin, type ResolvedConfig } from 'vite'

// Writes real HTML for every public page after the normal build, so search engines
// and link previews see its text, title and description without running JavaScript.
// In the browser, main.jsx takes the same HTML over. Build only. See DECISIONS.md
// § "Public pages are prerendered".
//
//   dist/index.html, dist/<path>/index.html  one per entry in src/pageMeta.ts
//   dist/shell.html                          the empty page, for everything else
//   dist/404.html                            served with status 404 by Vercel
//   dist/sitemap.xml, dist/robots.txt

export const SHELL = 'shell.html'
const NOT_FOUND = '/404'
const SHARE_IMAGE = { path: '/og.png', width: 1200, height: 630 }

interface PageMeta {
  title: string
  description: string
}

interface ServerEntry {
  renderPage: (path: string) => Promise<string>
  hasPhoneLayout: (path: string) => boolean
  PUBLIC_PAGES: Record<string, PageMeta>
  SITE_NAME: string
  SITE_ORIGIN: string
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function publicHead(path: string, page: PageMeta, origin: string, siteName: string) {
  const url = origin + path
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${siteName}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${origin}${SHARE_IMAGE.path}" />`,
    `<meta property="og:image:width" content="${SHARE_IMAGE.width}" />`,
    `<meta property="og:image:height" content="${SHARE_IMAGE.height}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ')
}

const privateHead = (title: string) =>
  `<title>${escapeHtml(title)}</title>\n    <meta name="robots" content="noindex" />`

function replaceOnce(html: string, pattern: RegExp, replacement: string) {
  if (!pattern.test(html)) throw new Error(`prerender: index.html no longer contains ${pattern}`)
  return html.replace(pattern, () => replacement)
}

const withHead = (html: string, head: string) =>
  replaceOnce(html, /<!-- page head -->[\s\S]*<!-- \/page head -->/, head)

function withBody(html: string, path: string, body: string, desktopOnly = false) {
  const layout = desktopOnly ? ' data-layout="desktop"' : ''
  const root = `<div id="root" data-page="${path}"${layout}>${body}</div>`
  return replaceOnce(html, /<div id="root"><\/div>/, root)
}

export const sitemap = (paths: string[], origin: string) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')

export function prerender(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'prerender',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved
    },
    // Must be listed before serviceWorker(), which keeps the shell for offline use.
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const page = bundle['index.html']
        if (page?.type !== 'asset') this.error('prerender: index.html is missing from the build')
        this.emitFile({
          type: 'asset',
          fileName: SHELL,
          source: withHead(String(page.source), privateHead('SpreadsheetMillionaire')),
        })
      },
    },
    async closeBundle(error) {
      if (error) return
      const dist = join(config.root, config.build.outDir)
      const template = await readFile(join(dist, 'index.html'), 'utf8')
      // Inside node_modules, so the server build finds the packages it imports.
      const serverDir = join(config.root, 'node_modules/.prerender')
      const write = async (file: string, content: string) => {
        await mkdir(dirname(join(dist, file)), { recursive: true })
        await writeFile(join(dist, file), content)
      }

      try {
        await build({
          root: config.root,
          configFile: false,
          logLevel: 'warn',
          plugins: [react()],
          build: {
            ssr: 'src/prerender.tsx',
            outDir: serverDir,
            emptyOutDir: true,
            copyPublicDir: false,
            rolldownOptions: { output: { entryFileNames: 'entry.js' } },
          },
        })
        // The query avoids a stale module when one process builds twice.
        const entry = `${pathToFileURL(join(serverDir, 'entry.js')).href}?${Date.now()}`
        const server: ServerEntry = await import(entry)
        const { renderPage, hasPhoneLayout, PUBLIC_PAGES, SITE_NAME, SITE_ORIGIN } = server

        for (const [path, page] of Object.entries(PUBLIC_PAGES)) {
          const head = publicHead(path, page, SITE_ORIGIN, SITE_NAME)
          const withMeta = withHead(template, head)
          const html = withBody(withMeta, path, await renderPage(path), hasPhoneLayout(path))
          await write(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`, html)
        }
        const missing = withHead(template, privateHead(`Page not found — ${SITE_NAME}`))
        await write('404.html', withBody(missing, NOT_FOUND, await renderPage(NOT_FOUND)))
        await write('sitemap.xml', sitemap(Object.keys(PUBLIC_PAGES), SITE_ORIGIN))
        await write(
          'robots.txt',
          `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
        )
        config.logger.info(`prerendered ${Object.keys(PUBLIC_PAGES).length} public pages`)
      } finally {
        await rm(serverDir, { recursive: true, force: true })
      }
    },
  }
}
