import { describe, expect, it } from 'vitest'
import { displayedReport, mergeNewest } from './useSharedReports'

describe('displayedReport', () => {
  const shared = { crowd: 'full' as const, at: 100, count: 4 }

  it('prefers the shared aggregate', () => {
    expect(displayedReport(shared, { crowd: 'empty', at: 50 })).toBe(shared)
  })

  it('shows a newer own report the server has not counted yet', () => {
    const own = { crowd: 'empty' as const, at: 200 }
    expect(displayedReport(shared, own)).toBe(own)
  })

  it('falls back to whichever exists', () => {
    expect(displayedReport(undefined, undefined)).toBeUndefined()
    expect(displayedReport(shared, undefined)).toBe(shared)
  })
})

describe('mergeNewest', () => {
  it('keeps a fresher aggregate over a stale cached one', () => {
    const fresh = { crowd: 'full' as const, at: 200, count: 3 }
    const stale = { crowd: 'half' as const, at: 100, count: 2 }
    expect(mergeNewest({ a: fresh }, { a: stale, b: stale })).toEqual({ a: fresh, b: stale })
  })

  it('takes newer fetched data', () => {
    const old = { crowd: 'full' as const, at: 100 }
    const now = { crowd: 'empty' as const, at: 300 }
    expect(mergeNewest({ a: old }, { a: now })).toEqual({ a: now })
  })
})
