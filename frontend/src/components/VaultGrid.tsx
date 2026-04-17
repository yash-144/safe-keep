'use client'
import type { Vault } from '../types'
import { VaultCard } from './VaultCard'

interface Props {
  vaults: Vault[]
  loading: boolean
  onWithdraw: (vault: Vault) => void
}

function SkeletonCard() {
  return (
    <div className="skeleton" style={{ height: '260px', border: '1px solid #2a3036', borderRadius: '16px', background: '#15171a' }} />
  )
}

export function VaultGrid({ vaults, loading, onWithdraw }: Props) {
  if (loading && vaults.length === 0) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px', alignItems: 'stretch' }}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  if (!loading && vaults.length === 0) {
    return (
      <div style={{
        border: '1px dashed #2a3036',
        borderRadius: '16px',
        background: '#15171a',
        padding: '60px 20px',
        textAlign: 'center',
        color: '#8b949e',
        fontFamily: 'var(--font-ui), sans-serif',
        fontSize: '14px',
        letterSpacing: '0.02em',
      }}>
        No funds locked yet. Create a vault to begin.
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px', alignItems: 'stretch' }}>
      {vaults.map(vault => (
        <div key={vault.id} style={{ height: '100%' }}>
          <VaultCard vault={vault} onWithdraw={onWithdraw} />
        </div>
      ))}
    </div>
  )
}
