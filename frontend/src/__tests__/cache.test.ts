import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getCachedVaults, setCachedVaults, getTxHistory, appendTxRecord, clearTxHistory } from '../lib/cache'
import type { Vault, TxRecord } from '../types'

const mockVaults: Vault[] = [
  { id: 1, owner: 'GABC', nickname: 'Test', amount: 100, unlockTime: 9999999999, createdAt: 1000, withdrawn: false }
]

const mockTx: TxRecord = {
  type: 'lock', vaultId: 1, nickname: 'Test', amount: 100, timestamp: 1000, txHash: 'abc123'
}

beforeEach(() => {
  localStorage.clear()
})

describe('vault cache', () => {
  it('returns null when cache is empty', () => {
    expect(getCachedVaults('GABC')).toBeNull()
  })

  it('stores and retrieves vaults', () => {
    setCachedVaults('GABC', mockVaults)
    const result = getCachedVaults('GABC')
    expect(result).toEqual(mockVaults)
  })
})

describe('tx history', () => {
  it('returns empty array when no history', () => {
    expect(getTxHistory('GABC')).toEqual([])
  })

  it('appends and retrieves tx records', () => {
    appendTxRecord('GABC', mockTx)
    const history = getTxHistory('GABC')
    expect(history).toHaveLength(1)
    expect(history[0].type).toBe('lock')
  })

  it('clears tx history', () => {
    appendTxRecord('GABC', mockTx)
    clearTxHistory('GABC')
    expect(getTxHistory('GABC')).toEqual([])
  })
})
