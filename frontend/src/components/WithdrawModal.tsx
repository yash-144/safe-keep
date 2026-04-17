'use client'
import { useState } from 'react'
import { contractWithdraw } from '../lib/contract'
import { getVaultStatus, formatXlm, calculatePenalty, calculatePayout } from '../lib/stellar'
import { appendTxRecord } from '../lib/cache'
import type { Vault } from '../types'

interface Props {
  vault: Vault
  address: string
  signTransaction: (xdr: string) => Promise<string>
  onSuccess: () => void | Promise<void>
  onClose: () => void
}

export function WithdrawModal({ vault, address, signTransaction, onSuccess, onClose }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const status = getVaultStatus(vault)
  const isEarly = status === 'locked'
  const penalty = isEarly ? calculatePenalty(vault.amount) : 0
  const payout = isEarly ? calculatePayout(vault.amount) : vault.amount

  const handleWithdraw = async () => {
    setLoading(true)
    setError(null)
    try {
      const txHash = await contractWithdraw(address, vault.id, signTransaction)
      appendTxRecord(address, {
        type: isEarly ? 'early_unlock' : 'unlock',
        vaultId: vault.id,
        nickname: vault.nickname,
        amount: payout,
        penalty: isEarly ? penalty : undefined,
        timestamp: Math.floor(Date.now() / 1000),
        txHash,
      })
      await onSuccess()
    } catch (err: any) {
      setError(err?.message || 'Transaction failed')
    } finally {
      setLoading(false)
    }
  }

  const rowStyle = {
    display: 'flex', justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #2a3036',
    fontFamily: 'var(--font-ui), sans-serif',
    fontSize: '13px',
    fontWeight: 500,
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(8,10,12,0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px', backdropFilter: 'blur(4px)' }}>
      <div style={{ background: '#15171a', border: '1px solid #2a3036', borderRadius: '16px', width: '100%', maxWidth: '420px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '18px', color: '#ffffff', fontWeight: 600, letterSpacing: '-0.01em' }}>{isEarly ? 'Early Withdrawal' : 'Withdraw Funds'}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '24px', transition: 'color 0.2s' }} onMouseOver={(e) => e.currentTarget.style.color = '#e2e8f0'} onMouseOut={(e) => e.currentTarget.style.color = '#8b949e'}>×</button>
        </div>

        {isEarly && (
          <div style={{ background: 'rgba(210, 153, 34, 0.1)', border: '1px solid rgba(210, 153, 34, 0.4)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ color: '#d29922', fontSize: '12px', fontFamily: 'var(--font-ui), sans-serif', letterSpacing: '0.05em', fontWeight: 600, textTransform: 'uppercase' }}>
              Early Withdrawal Penalty
            </span>
            <span style={{ color: '#e2e8f0', fontSize: '13px', fontFamily: 'var(--font-ui), sans-serif', lineHeight: 1.4 }}>
              You will pay a penalty of <span style={{ color: '#d29922', fontWeight: 600 }}>{formatXlm(penalty)} XLM</span> and receive <span style={{ fontWeight: 600 }}>{formatXlm(payout)} XLM</span>.
            </span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={rowStyle}>
            <span style={{ color: '#8b949e' }}>Vault</span>
            <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{vault.nickname}</span>
          </div>
          <div style={rowStyle}>
            <span style={{ color: '#8b949e' }}>Locked Balance</span>
            <span style={{ color: '#e2e8f0', fontWeight: 600, fontFamily: 'var(--font-brand), sans-serif', fontSize: '14px' }}>{formatXlm(vault.amount)} XLM</span>
          </div>
          {isEarly && (
            <div style={rowStyle}>
              <span style={{ color: '#8b949e' }}>Penalty</span>
              <span style={{ color: '#d29922', fontWeight: 600, fontFamily: 'var(--font-brand), sans-serif', fontSize: '14px' }}>-{formatXlm(penalty)} XLM</span>
            </div>
          )}
          <div style={{ ...rowStyle, borderBottom: 'none', paddingTop: '16px', marginTop: '4px' }}>
            <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: 600 }}>You Receive</span>
            <span style={{ color: isEarly ? '#d29922' : '#2ea043', fontSize: '18px', fontWeight: 700, fontFamily: 'var(--font-brand), sans-serif' }}>{formatXlm(payout)} XLM</span>
          </div>
        </div>

        {error && (
          <div style={{ color: '#ff7b72', background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.4)', borderRadius: '8px', padding: '12px', fontSize: '13px', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 500 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            onClick={onClose}
            disabled={loading}
            style={{
              flex: 1,
              background: '#1c2024',
              border: '1px solid #30363d',
              color: '#c9d1d9',
              padding: '12px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              fontFamily: 'var(--font-ui), sans-serif',
              fontSize: '13px',
              borderRadius: '8px',
              fontWeight: 600,
              transition: 'background 0.2s',
            }}
            onMouseOver={(e) => { if(!loading) e.currentTarget.style.background = '#21262d' }}
            onMouseOut={(e) => { if(!loading) e.currentTarget.style.background = '#1c2024' }}
          >
            Cancel
          </button>
          <button
            onClick={handleWithdraw}
            disabled={loading}
            style={{
              flex: 2,
              background: isEarly ? 'transparent' : '#238636',
              border: `1px solid ${isEarly ? '#d29922' : '#2ea043'}`,
              color: isEarly ? '#d29922' : '#ffffff',
              padding: '12px',
              cursor: loading ? 'default' : 'pointer',
              fontFamily: 'var(--font-ui), sans-serif',
              fontSize: '13px',
              letterSpacing: '0.02em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              borderRadius: '8px',
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              if(!loading) {
                if (isEarly) e.currentTarget.style.background = 'rgba(210, 153, 34, 0.1)';
                else e.currentTarget.style.background = '#2ea043';
              }
            }}
            onMouseOut={(e) => {
              if(!loading) {
                if (isEarly) e.currentTarget.style.background = 'transparent';
                else e.currentTarget.style.background = '#238636';
              }
            }}
          >
            {loading && <span className="spinner" />}
            {loading ? 'Confirming...' : isEarly ? 'Accept Penalty & Withdraw' : 'Withdraw Funds'}
          </button>
        </div>
      </div>
    </div>
  )
}
