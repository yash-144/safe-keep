'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { contractGetVaults } from '../lib/contract'
import { getCachedVaults, setCachedVaults } from '../lib/cache'
import type { Vault } from '../types'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export function useVaults(address: string | null) {
  const [vaults, setVaults] = useState<Vault[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const latestVaultsRef = useRef<Vault[]>([])

  useEffect(() => {
    latestVaultsRef.current = vaults
  }, [vaults])

  const fetchVaults = useCallback(async (addr: string, forceFresh = false) => {
    setLoading(true)
    setError(null)

    const cached = forceFresh ? null : getCachedVaults(addr)
    if (cached) {
      setVaults(cached)
      setLoading(false)
    }

    try {
      const previousSignature = JSON.stringify(latestVaultsRef.current)

      const first = await contractGetVaults(addr)
      setVaults(first)
      setCachedVaults(addr, first)

      if (forceFresh && JSON.stringify(first) === previousSignature) {
        // After tx confirmation, contract state can take a moment to appear on read RPC.
        for (let attempt = 0; attempt < 4; attempt += 1) {
          await delay(800)
          const retry = await contractGetVaults(addr)
          setVaults(retry)
          setCachedVaults(addr, retry)

          if (JSON.stringify(retry) !== previousSignature) {
            break
          }
        }
      }
    } catch (err) {
      if (!cached) {
        setError('Failed to load vaults')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!address) {
      setVaults([])
      return
    }
    fetchVaults(address)
  }, [address, fetchVaults])

  const refetch = useCallback(async (forceFresh = false) => {
    if (address) await fetchVaults(address, forceFresh)
  }, [address, fetchVaults])

  return { vaults, loading, error, refetch }
}
