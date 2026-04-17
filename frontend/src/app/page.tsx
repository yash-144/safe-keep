'use client'
import { useMemo, useState } from 'react'
import { WalletConnect } from '../components/WalletConnect'
import { VaultGrid } from '../components/VaultGrid'
import { CreateVaultModal } from '../components/CreateVaultModal'
import { WithdrawModal } from '../components/WithdrawModal'
import { TxHistory } from '../components/TxHistory'
import { useFreighter } from '../hooks/useFreighter'
import { useVaults } from '../hooks/useVaults'
import { getTxHistory } from '../lib/cache'
import { formatXlm } from '../lib/stellar'
import type { Vault } from '../types'

export default function Home() {
  const { wallet, connect, disconnect, signTransaction } = useFreighter()
  const { vaults, loading, refetch } = useVaults(wallet.address)
  const [showCreate, setShowCreate] = useState(false)
  const [withdrawVault, setWithdrawVault] = useState<Vault | null>(null)
  const [historyVersion, setHistoryVersion] = useState(0)

  const orderedVaults = useMemo(() => {
    const latestTxByVaultId = new Map<number, number>()

    if (wallet.address) {
      const history = getTxHistory(wallet.address)
      for (const tx of history) {
        if (tx.vaultId <= 0) continue
        const prev = latestTxByVaultId.get(tx.vaultId) ?? 0
        if (tx.timestamp > prev) {
          latestTxByVaultId.set(tx.vaultId, tx.timestamp)
        }
      }
    }

    const modifiedAt = (vault: Vault) => Math.max(vault.createdAt, latestTxByVaultId.get(vault.id) ?? 0)
    return [...vaults].sort((a, b) => modifiedAt(b) - modifiedAt(a))
  }, [vaults, wallet.address, historyVersion])

  const activeFunds = useMemo(() => {
    return vaults
      .filter(vault => !vault.withdrawn)
      .reduce((total, vault) => total + vault.amount, 0)
  }, [vaults])

  const handleVaultSuccess = async () => {
    setShowCreate(false)
    setWithdrawVault(null)
    setHistoryVersion(version => version + 1)
    await refetch(true)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0d1117', color: '#c9d1d9' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid #2a3036',
        padding: '0 32px',
        minHeight: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#15171a',
      }}>
        <span className="brand-title">
          SAFEKEEP
        </span>
        <WalletConnect
          wallet={wallet}
          onConnect={connect}
          onDisconnect={disconnect}
        />
      </header>

      {/* Not connected */}
      {!wallet.connected && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 58px)', gap: '16px', padding: '24px' }}>
          <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '14px', color: wallet.connecting ? '#8b949e' : '#e2e8f0', letterSpacing: '0.04em', textAlign: 'center', fontWeight: 600 }}>
            Connect Freighter wallet to continue
          </span>
        </div>
      )}

      {/* Connected */}
      {wallet.connected && wallet.address && (
        <main style={{ padding: '40px 28px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '48px', maxWidth: '1280px', margin: '0 auto' }}>
          {/* Left — Vault grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{
              border: '1px solid #2a3036',
              borderRadius: '16px',
              padding: '24px',
              background: '#15171a',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            }}>
              <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '13px', color: '#8b949e', letterSpacing: '0.05em', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Active Funds
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontFamily: 'var(--font-brand), sans-serif', fontSize: '40px', color: '#ffffff', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 }}>
                  {formatXlm(activeFunds)}
                </span>
                <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '16px', color: '#8b949e', fontWeight: 600 }}>
                  XLM
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '16px', color: '#e2e8f0', letterSpacing: '0.02em', fontWeight: 600 }}>
                Your Vaults <span style={{ color: '#8b949e', fontWeight: 500 }}>({vaults.length})</span>
              </span>
              <button
                onClick={() => setShowCreate(true)}
                style={{
                  background: '#e2e8f0',
                  color: '#0d1117',
                  padding: '10px 16px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui), sans-serif',
                  fontSize: '13px',
                  letterSpacing: '0.02em',
                  borderRadius: '8px',
                  fontWeight: 600,
                  border: 'none',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(226, 232, 240, 0.1)',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = '#e2e8f0';
                  e.currentTarget.style.transform = 'none';
                }}
              >
                + Create Vault
              </button>
            </div>
            <VaultGrid vaults={orderedVaults} loading={loading} onWithdraw={setWithdrawVault} />
          </div>

          {/* Right — Tx history */}
          <div style={{ borderLeft: '1px solid #2a3036', paddingLeft: '48px' }}>
            <TxHistory key={`${wallet.address}-${historyVersion}`} address={wallet.address} />
          </div>
        </main>
      )}

      {/* Modals */}
      {showCreate && wallet.address && (
        <CreateVaultModal
          address={wallet.address}
          signTransaction={signTransaction}
          onSuccess={handleVaultSuccess}
          onClose={() => setShowCreate(false)}
        />
      )}
      {withdrawVault && wallet.address && (
        <WithdrawModal
          vault={withdrawVault}
          address={wallet.address}
          signTransaction={signTransaction}
          onSuccess={handleVaultSuccess}
          onClose={() => setWithdrawVault(null)}
        />
      )}
    </div>
  )
}
