import { describe, it, expect } from 'vitest'
import { calculatePenalty, calculatePayout } from '../lib/stellar'

describe('penalty calculations', () => {
  it('calculates 5% penalty correctly', () => {
    expect(calculatePenalty(100)).toBe(5)
    expect(calculatePenalty(200)).toBe(10)
    expect(calculatePenalty(47.5)).toBeCloseTo(2.375)
  })

  it('calculates 95% payout correctly', () => {
    expect(calculatePayout(100)).toBe(95)
    expect(calculatePayout(200)).toBe(190)
  })

  it('handles zero amount', () => {
    expect(calculatePenalty(0)).toBe(0)
    expect(calculatePayout(0)).toBe(0)
  })
})
