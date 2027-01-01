import { describe, expect, it } from 'vitest'
import { scrubUrls } from './scrubUrls'

describe('scrubUrls', () => {
  it('drops query strings and hashes from nested URLs', () => {
    expect(
      scrubUrls({
        $current_url: 'https://x.com/app/calculator/sankey?data=eyJzYWxhcnkiOjQyMDB9#top',
        nested: [{ to: '/app/calculator/sankey?data=abc' }],
      })
    ).toEqual({
      $current_url: 'https://x.com/app/calculator/sankey',
      nested: [{ to: '/app/calculator/sankey' }],
    })
  })

  it('masks password-reset tokens', () => {
    expect(scrubUrls('https://x.com/reset-password/s3cret')).toBe(
      'https://x.com/reset-password/[token]'
    )
  })

  it('leaves everything else alone', () => {
    const date = new Date(0)
    const event = { calc_type: 'fire', note: 'why? #1', count: 2, none: null, date }
    expect(scrubUrls(event)).toEqual(event)
  })
})
