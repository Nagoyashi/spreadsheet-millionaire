/// <reference lib="webworker" />

// Service worker: lets the app open without a connection.
//
// It keeps the files of one build (the page shell, scripts, styles) and nothing
// else. Requests to /api never pass through it, so no account or financial data
// is ever stored here.
//
//   - Opening a page: network first, so a new release shows up straight away. The
//     kept shell is used only when the network fails or takes too long.
//   - Scripts and styles of this build: from the kept files. Their names carry a
//     content hash, so a kept file is never out of date.
//
// There is no skipWaiting(): a new worker takes over once every open tab is closed,
// so a tab on the previous build keeps the files it still needs.

export {} // a module, so that `self` below can differ from the page's

declare const self: ServiceWorkerGlobalScope
// Added by vite-plugins/serviceWorker.ts at build time.
declare const __BUILD_ID__: string
declare const __FILES__: string[]

const CACHE_PREFIX = 'sm-app-'
const CACHE = CACHE_PREFIX + __BUILD_ID__
const SHELL = '/index.html'
const PAGE_TIMEOUT_MS = 5_000

const keptFiles = new Set(__FILES__)

self.addEventListener('install', (event) => {
  // All or nothing: if one file is missing, this worker is discarded and the
  // browser tries again on a later visit.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(__FILES__)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      const old = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
      await Promise.all(old.map((name) => caches.delete(name)))
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') event.respondWith(openPage(request))
  else if (keptFiles.has(url.pathname)) event.respondWith(keptFile(url.pathname, request))
})

async function openPage(request: Request): Promise<Response> {
  const network = fetch(request)
  network.catch(() => {}) // it may fail after the timeout has already answered
  try {
    return await Promise.race([network, rejectAfter(PAGE_TIMEOUT_MS)])
  } catch {
    return (await fromCache(SHELL)) ?? network
  }
}

async function keptFile(path: string, request: Request): Promise<Response> {
  return (await fromCache(path)) ?? fetch(request)
}

async function fromCache(path: string) {
  const cache = await caches.open(CACHE)
  return cache.match(path)
}

function rejectAfter(ms: number) {
  return new Promise<never>((_resolve, reject) => {
    setTimeout(() => reject(new Error('timeout')), ms)
  })
}
