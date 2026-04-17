'use client'
import { useState, useCallback, useEffect } from 'react'
import {
  getPublicKey,
  isAllowed,
  isConnected,
  requestAccess,
  signTransaction as freighterSignTransaction,
} from '@stellar/freighter-api'
import { Networks } from '@stellar/stellar-sdk'
import type { WalletState } from '../types'

const WALLET_SESSION_KEY = 'ssv_wallet_connected'
const NETWORK_PASSPHRASE = process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE || Networks.TESTNET

export function useFreighter() {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    connected: false,
    connecting: false,
  })

  const connect = useCallback(async () => {
    setWallet(prev => ({ ...prev, connecting: true }))
    try {
      const hasFreighter = await isConnected()
      if (!hasFreighter) {
        window.open('https://www.freighter.app/', '_blank')
        setWallet({ address: null, connected: false, connecting: false })
        return
      }

      const address = await requestAccess()
      if (!address) {
        throw new Error('Freighter did not return a public key')
      }

      setWallet({ address, connected: true, connecting: false })
      localStorage.setItem(WALLET_SESSION_KEY, 'true')
    } catch {
      setWallet({ address: null, connected: false, connecting: false })
      localStorage.removeItem(WALLET_SESSION_KEY)
    }
  }, [])

  const disconnect = useCallback(() => {
    setWallet({ address: null, connected: false, connecting: false })
    localStorage.removeItem(WALLET_SESSION_KEY)
  }, [])

  useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
      if (localStorage.getItem(WALLET_SESSION_KEY) !== 'true') return

      setWallet(prev => ({ ...prev, connecting: true }))
      try {
        const hasFreighter = await isConnected()
        const allowed = hasFreighter && await isAllowed()
        if (!allowed) throw new Error('Freighter access is not allowed')

        const address = await getPublicKey()
        if (!address) throw new Error('Freighter did not return a public key')

        if (!cancelled) {
          setWallet({ address, connected: true, connecting: false })
        }
      } catch {
        localStorage.removeItem(WALLET_SESSION_KEY)
        if (!cancelled) {
          setWallet({ address: null, connected: false, connecting: false })
        }
      }
    }

    restoreSession()

    return () => {
      cancelled = true
    }
  }, [])

  const signTransaction = useCallback(async (xdr: string): Promise<string> => {
    const signed = await freighterSignTransaction(xdr, {
      network: 'TESTNET',
      networkPassphrase: NETWORK_PASSPHRASE,
    })

    if (typeof signed === 'string') {
      return signed
    }

    const signedTxXdr = (signed as any)?.signedTxXdr ?? (signed as any)?.result?.signedTxXdr
    if (typeof signedTxXdr === 'string' && signedTxXdr.length > 0) {
      return signedTxXdr
    }

    const freighterError = (signed as any)?.error ?? (signed as any)?.message
    throw new Error(freighterError || 'Freighter did not return a signed transaction')
  }, [])

  return { wallet, connect, disconnect, signTransaction }
}
