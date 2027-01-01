import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import App from './App.jsx'

export { hasPhoneLayout, PUBLIC_PAGES, SITE_NAME, SITE_ORIGIN } from './pageMeta'

// Runs at build time only, called by vite-plugins/prerender.ts. Renders a page the
// way a signed-out visitor sees it before the backend has answered.
export async function renderPage(path: string): Promise<string> {
  let failure: unknown
  const { prelude } = await prerender(
    <StrictMode>
      <App router={StaticRouter} routerProps={{ location: path }} />
    </StrictMode>,
    {
      onError: (error) => {
        failure ??= error
      },
      // By default React moves large parts into inline scripts, which the
      // Content-Security-Policy blocks.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
    }
  )
  // Fail the build instead of publishing a page with a part missing.
  if (failure) throw failure
  return new Response(prelude).text()
}
