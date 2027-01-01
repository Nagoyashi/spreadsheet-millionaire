import { useEffect } from 'react'
import { SITE_NAME } from '../pageMeta'

// Keeps the browser tab's title right while moving around inside the app. Public
// pages take their title from pageMeta.ts, which also feeds the prerendered HTML.
// Call once near the top of a route component:
//
//   useDocumentTitle(pageTitle('/privacy'))
//
// The title resets when the component unmounts, so a stale calculator title never
// lingers on a route that forgot to set its own.

export function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = title
    return () => { document.title = SITE_NAME }
  }, [title])
}
