'use client'
import type { Vault } from '../types'
import { getVaultStatus, formatXlm } from '../lib/stellar'
import { CountdownTimer } from './CountdownTimer'

interface Props {
  vault: Vault
  onWithdraw: (vault: Vault) => void
}

const STATUS_COLORS: Record<string, string> = {
  locked: '#ffb454',
  unlocked: '#5fd08b',
  withdrawn: '#7f8a96',
}

export function VaultCard({ vault, onWithdraw }: Props) {
  const status = getVaultStatus(vault)
  const isEarly = status === 'locked'

  return (
    <div style={{
      background: '#15171a',
      border: '1px solid #2a3036',
      borderRadius: '16px',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: '260px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      cursor: 'default',
    }}>
      {/* Top Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <span style={{
          fontFamily: 'var(--font-ui), sans-serif',
          fontSize: '15px',
          color: '#e2e8f0',
          fontWeight: 600,
          maxWidth: '70%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          lineHeight: 1.2,
        }}>
          {vault.nickname}
        </span>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '6px', 
          background: '#1c2024', 
          padding: '4px 8px', 
          borderRadius: '12px',
          border: '1px solid #2a3036' 
        }}>
          <span style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: STATUS_COLORS[status],
            boxShadow: `0 0 8px ${STATUS_COLORS[status]}80`
          }} />
          <span style={{
            fontFamily: 'var(--font-ui), sans-serif', 
            fontSize: '11px',
            color: STATUS_COLORS[status], 
            letterSpacing: '0.04em', 
            fontWeight: 700,
            textTransform: 'uppercase'
          }}>
            {status}
          </span>
        </div>
      </div>

      {/* Main Value Area */}
      <div style={{ marginBottom: 'auto' }}>
        <span style={{
          fontFamily: 'var(--font-ui), sans-serif',
          fontSize: '12px',
          color: '#8b949e',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          fontWeight: 600,
          display: 'block',
          marginBottom: '4px'
        }}>
          Locked Balance
        </span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
          <span style={{
            fontFamily: 'var(--font-brand), sans-serif',
            fontSize: '32px',
            color: '#ffffff',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}>
            {formatXlm(vault.amount)}
          </span>
          <span style={{ 
            color: '#8b949e', 
            fontSize: '14px', 
            fontWeight: 600, 
            fontFamily: 'var(--font-ui), sans-serif' 
          }}>
            XLM
          </span>
        </div>
      </div>

      {/* Bottom Action Area */}
      <div style={{ 
        marginTop: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{ minHeight: '20px', display: 'flex', alignItems: 'center' }}>
          {status !== 'withdrawn' ? (
            <CountdownTimer unlockTime={vault.unlockTime} />
          ) : (
            <span style={{ 
              fontFamily: 'var(--font-ui), sans-serif', 
              fontSize: '13px', 
              color: '#8b949e', 
              fontWeight: 500 
            }}>
              Funds transferred to wallet
            </span>
          )}
        </div>

        <button
          onClick={() => !vault.withdrawn && onWithdraw(vault)}
          disabled={vault.withdrawn}
          style={{
            background: vault.withdrawn ? '#161b22' : isEarly ? 'transparent' : '#238636',
            border: vault.withdrawn
              ? '1px solid #30363d'
              : isEarly
                ? '1px solid #d29922'
                : '1px solid #2ea043',
            color: vault.withdrawn ? '#8b949e' : isEarly ? '#d29922' : '#ffffff',
            padding: '12px',
            cursor: vault.withdrawn ? 'not-allowed' : 'pointer',
            fontFamily: 'var(--font-ui), sans-serif',
            fontSize: '13px',
            letterSpacing: '0.02em',
            width: '100%',
            transition: 'all 0.2s ease',
            borderRadius: '8px',
            fontWeight: 600,
            opacity: vault.withdrawn ? 0.6 : 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
          onMouseOver={(e) => {
            if (!vault.withdrawn) {
              if (isEarly) {
                e.currentTarget.style.background = 'rgba(210, 153, 34, 0.1)';
              } else {
                e.currentTarget.style.background = '#2ea043';
                e.currentTarget.style.boxShadow = '0 0 12px rgba(46, 160, 67, 0.4)';
              }
            }
          }}
          onMouseOut={(e) => {
            if (!vault.withdrawn) {
              if (isEarly) {
                e.currentTarget.style.background = 'transparent';
              } else {
                e.currentTarget.style.background = '#238636';
                e.currentTarget.style.boxShadow = 'none';
              }
            }
          }}
        >
          {vault.withdrawn ? 'Withdrawn' : isEarly ? 'Withdraw Early (Penalty)' : 'Withdraw Funds'}
        </button>
      </div>
    </div>
  )
}
