// Removes private parts from URLs before they leave the browser in analytics or
// error reports: the query string and hash (a shared Sankey link carries the
// visitor's income and expenses in ?data=) and password-reset tokens.
// Walks plain objects/arrays and rewrites only strings that are URLs or paths.

const URL_LIKE = /^(https?:\/\/|\/)/i

function scrubString(value: string): string {
  if (!URL_LIKE.test(value)) return value
  return value.replace(/[?#].*$/s, '').replace(/(\/reset-password\/)[^/]+/, '$1[token]')
}

export function scrubUrls<T>(value: T): T {
  if (typeof value === 'string') return scrubString(value) as T
  if (Array.isArray(value)) return value.map(scrubUrls) as T
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrubUrls(v)])) as T
  }
  return value
}
