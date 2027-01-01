import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { canonicalUrl } from '../pageMeta'

// Keeps <link rel="canonical"> right while moving around inside the app. Phones use
// it for "Share", so a stale one would share the page the visit started on.
export default function CanonicalLink() {
  const { pathname } = useLocation()

  useEffect(() => {
    const href = canonicalUrl(pathname)
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!href) {
      link?.remove()
      return
    }
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.append(link)
    }
    link.href = href
  }, [pathname])

  return null
}
