import { useEffect } from 'react'
import { useIsPhone } from './useIsPhone'

const themeMeta = () => document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')

// The hex colour a Tailwind gradient starts with, darkened by `shade` (1 = as is).
function startColor(gradient: string, shade: number): string | null {
  const name = /from-([a-z]+-\d+)/.exec(gradient)?.[1]
  const hex = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
  if (!/^#[\da-f]{6}$/i.test(hex)) return null
  const channel = (at: number) =>
    Math.round(Number.parseInt(hex.slice(at, at + 2), 16) * shade)
      .toString(16)
      .padStart(2, '0')
  return `#${channel(1)}${channel(3)}${channel(5)}`
}

/** On phones, colours the bar around the clock like the header below it. */
export function useGradientStatusBar(gradient: string, shade = 1) {
  const isPhone = useIsPhone()
  useEffect(() => {
    const meta = themeMeta()
    const color = isPhone ? startColor(gradient, shade) : null
    if (!meta || !color) return
    const before = meta.content
    meta.content = color
    return () => {
      meta.content = before
    }
  }, [isPhone, gradient, shade])
}
