// Turns a series into SVG paths for ResultPanel. The chart is drawn in a
// 100 × 100 box and stretched to fit, so positions are percentages.

const TOP = 8
const BOTTOM = 94

export const xAt = (index: number, length: number) =>
  length > 1 ? 3 + (index / (length - 1)) * 94 : 3

export const yAt = (value: number, highest: number) =>
  highest > 0 ? BOTTOM - (value / highest) * (BOTTOM - TOP) : BOTTOM

export function linePath(values: number[], highest: number): string {
  return values
    .map(
      (v, i) => `${i ? 'L' : 'M'}${xAt(i, values.length).toFixed(2)} ${yAt(v, highest).toFixed(2)}`
    )
    .join('')
}

export function areaPath(values: number[], highest: number): string {
  if (values.length === 0) return ''
  return `${linePath(values, highest)}L${xAt(values.length - 1, values.length)} 100L3 100Z`
}
