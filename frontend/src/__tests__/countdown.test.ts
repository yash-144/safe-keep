import { describe, it, expect } from 'vitest'
import { getTimeRemaining } from '../lib/stellar'

describe('getTimeRemaining', () => {
  it('returns isUnlocked true for past timestamps', () => {
    const past = Math.floor(Date.now() / 1000) - 100
    const result = getTimeRemaining(past)
    expect(result.isUnlocked).toBe(true)
    expect(result.days).toBe(0)
    expect(result.hours).toBe(0)
  })

  it('returns correct breakdown for future timestamps', () => {
    const now = Math.floor(Date.now() / 1000)
    const future = now + (2 * 86400) + (3 * 3600) + (15 * 60) + 30
    const result = getTimeRemaining(future)
    expect(result.isUnlocked).toBe(false)
    expect(result.days).toBe(2)
    expect(result.hours).toBe(3)
    expect(result.minutes).toBe(15)
  })

  it('returns isUnlocked true for exactly current timestamp', () => {
    const now = Math.floor(Date.now() / 1000)
    const result = getTimeRemaining(now)
    expect(result.isUnlocked).toBe(true)
  })
})
