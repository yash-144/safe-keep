import type { Vault, TxRecord } from '../types'

const VAULT_KEY = (address: string) => `ssv_vaults_${address}`
const TX_KEY = (address: string) => `ssv_tx_${address}`

export function getCachedVaults(address: string): Vault[] | null {
  try {
    const raw = localStorage.getItem(VAULT_KEY(address))
    if (!raw) return null
    return JSON.parse(raw) as Vault[]
  } catch {
    return null
  }
}

export function setCachedVaults(address: string, vaults: Vault[]): void {
  try {
    localStorage.setItem(VAULT_KEY(address), JSON.stringify(vaults))
  } catch {}
}

export function getTxHistory(address: string): TxRecord[] {
  try {
    const raw = localStorage.getItem(TX_KEY(address))
    if (!raw) return []
    return JSON.parse(raw) as TxRecord[]
  } catch {
    return []
  }
}

export function appendTxRecord(address: string, record: TxRecord): void {
  try {
    const history = getTxHistory(address)
    history.unshift(record)
    localStorage.setItem(TX_KEY(address), JSON.stringify(history.slice(0, 50)))
  } catch {}
}

export function clearTxHistory(address: string): void {
  try {
    localStorage.removeItem(TX_KEY(address))
  } catch {}
}
