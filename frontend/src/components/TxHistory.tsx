'use client'
import { useEffect, useState } from 'react'
import { getTxHistory, clearTxHistory } from '../lib/cache'
import { stellarExpertUrl, formatXlm } from '../lib/stellar'
import type { TxRecord } from '../types'

interface Props {
  address: string
}

const TYPE_LABELS: Record<TxRecord['type'], string> = {
  lock: 'Locked',
  unlock: 'Unlocked',
  early_unlock: 'Early Unlock',
}

const TYPE_COLORS: Record<TxRecord['type'], string> = {
  lock: '#58a6ff',
  unlock: '#2ea043',
  early_unlock: '#d29922',
}

export function TxHistory({ address }: Props) {
  const [history, setHistory] = useState<TxRecord[]>([])

  useEffect(() => {
    setHistory(getTxHistory(address))
  }, [address])

  const handleClear = () => {
    clearTxHistory(address)
    setHistory([])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0 16px' }}>
        <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '13px', color: '#e2e8f0', letterSpacing: '0.04em', fontWeight: 600, textTransform: 'uppercase' }}>
          Transaction History
        </span>
        {history.length > 0 && (
          <button onClick={handleClear} style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontFamily: 'var(--font-ui), sans-serif', fontSize: '11px', letterSpacing: '0.04em', fontWeight: 600 }}>
            Clear Activity
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div style={{ color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif', fontSize: '13px', padding: '24px 0', borderTop: '1px solid #2a3036' }}>
          No transactions yet.
        </div>
      ) : (
        history.map((tx, i) => (
          <div key={i} style={{ borderTop: '1px solid #2a3036', padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ 
                fontSize: '11px', 
                fontFamily: 'var(--font-ui), sans-serif', 
                color: TYPE_COLORS[tx.type], 
                backgroundColor: `${TYPE_COLORS[tx.type]}15`,
                borderRadius: '12px', 
                padding: '4px 8px', 
                fontWeight: 600 
              }}>
                {TYPE_LABELS[tx.type]}
              </span>
              <span style={{ fontSize: '13px', fontFamily: 'var(--font-brand), sans-serif', color: '#ffffff', fontWeight: 700 }}>
                {formatXlm(tx.amount)} XLM
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
              <span style={{ fontSize: '13px', color: '#e2e8f0', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 500 }}>
                {tx.nickname}
              </span>
              {tx.penalty && (
                <span style={{ fontSize: '12px', color: '#d29922', fontFamily: 'var(--font-brand), sans-serif', fontWeight: 600 }}>
                  -{formatXlm(tx.penalty)} XLM
                </span>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif' }}>
                {new Date(tx.timestamp * 1000).toLocaleString(undefined, {
                  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
                })}
              </span>
              <a href={stellarExpertUrl(tx.txHash)} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: '11px', color: '#58a6ff', fontFamily: 'var(--font-ui), sans-serif', textDecoration: 'none', fontWeight: 500 }}>
                {tx.txHash.slice(0, 6)}... ↗
              </a>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
