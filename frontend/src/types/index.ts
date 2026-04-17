export interface Vault {
  id: number
  owner: string
  nickname: string
  amount: number
  unlockTime: number
  createdAt: number
  withdrawn: boolean
}

export interface TxRecord {
  type: 'lock' | 'unlock' | 'early_unlock'
  vaultId: number
  nickname: string
  amount: number
  penalty?: number
  timestamp: number
  txHash: string
}

export type WalletState = {
  address: string | null
  connected: boolean
  connecting: boolean
}

export type VaultStatus = 'locked' | 'unlocked' | 'withdrawn'

export interface TimeRemaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  isUnlocked: boolean
}
