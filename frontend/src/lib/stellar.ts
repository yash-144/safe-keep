import type { TimeRemaining, Vault, VaultStatus } from '../types'

export const STROOPS_PER_XLM = 10_000_000

export function xlmToStroops(xlm: number): bigint {
  return BigInt(Math.round(xlm * STROOPS_PER_XLM))
}

export function stroopsToXlm(stroops: bigint | number): number {
  return Number(stroops) / STROOPS_PER_XLM
}

export function calculatePenalty(amount: number): number {
  return amount * 0.05
}

export function calculatePayout(amount: number): number {
  return amount * 0.95
}

export function truncateAddress(address: string): string {
  return `${address.slice(0, 4)}...${address.slice(-4)}`
}

export function getTimeRemaining(unlockTime: number): TimeRemaining {
  const now = Math.floor(Date.now() / 1000)
  const diff = unlockTime - now

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isUnlocked: true }
  }

  const days = Math.floor(diff / 86400)
  const hours = Math.floor((diff % 86400) / 3600)
  const minutes = Math.floor((diff % 3600) / 60)
  const seconds = diff % 60

  return { days, hours, minutes, seconds, isUnlocked: false }
}

export function getVaultStatus(vault: Vault): VaultStatus {
  if (vault.withdrawn) return 'withdrawn'
  if (Math.floor(Date.now() / 1000) >= vault.unlockTime) return 'unlocked'
  return 'locked'
}

export function formatXlm(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 7 })
}

export function stellarExpertUrl(txHash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${txHash}`
}
