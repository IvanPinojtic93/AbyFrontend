import { computeVisiblePages } from '@/utils/pagination'
import { describe, expect, it } from 'vitest'

describe('computeVisiblePages', () => {
  it('returns an empty array when total is 0', () => {
    expect(computeVisiblePages(1, 0)).toEqual([])
  })

  it('returns a single page when total is 1', () => {
    expect(computeVisiblePages(1, 1)).toEqual([1])
  })

  it('returns all pages when total is less than maxVisible', () => {
    expect(computeVisiblePages(1, 3)).toEqual([1, 2, 3])
  })

  it('returns exactly maxVisible pages when total equals maxVisible', () => {
    expect(computeVisiblePages(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('starts at page 1 when current page is near the beginning', () => {
    const pages = computeVisiblePages(1, 20)
    expect(pages[0]).toBe(1)
    expect(pages).toHaveLength(5)
  })

  it('ends at total when current page is near the end', () => {
    const pages = computeVisiblePages(20, 20)
    expect(pages[pages.length - 1]).toBe(20)
    expect(pages).toHaveLength(5)
  })

  it('centres around the current page when in the middle', () => {
    const pages = computeVisiblePages(10, 20)
    expect(pages).toEqual([8, 9, 10, 11, 12])
  })

  it('never returns more than maxVisible pages', () => {
    for (let current = 1; current <= 20; current++) {
      expect(computeVisiblePages(current, 20).length).toBeLessThanOrEqual(5)
    }
  })

  it('never returns pages below 1', () => {
    for (let current = 1; current <= 20; current++) {
      expect(Math.min(...computeVisiblePages(current, 20))).toBeGreaterThanOrEqual(1)
    }
  })

  it('never returns pages above total', () => {
    for (let current = 1; current <= 20; current++) {
      expect(Math.max(...computeVisiblePages(current, 20))).toBeLessThanOrEqual(20)
    }
  })

  it('always includes the current page', () => {
    for (let current = 1; current <= 20; current++) {
      expect(computeVisiblePages(current, 20)).toContain(current)
    }
  })

  it('respects a custom maxVisible', () => {
    const pages = computeVisiblePages(5, 20, 3)
    expect(pages).toHaveLength(3)
    expect(pages).toContain(5)
  })

  it('clamps correctly on page 2 with large total', () => {
    expect(computeVisiblePages(2, 100)).toEqual([1, 2, 3, 4, 5])
  })

  it('clamps correctly on second-to-last page with large total', () => {
    const pages = computeVisiblePages(99, 100)
    expect(pages).toEqual([96, 97, 98, 99, 100])
  })
})
