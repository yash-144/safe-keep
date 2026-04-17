'use client'
import { useState } from 'react'
import { contractCreateVault } from '../lib/contract'
import { xlmToStroops, formatXlm } from '../lib/stellar'
import { appendTxRecord } from '../lib/cache'

interface Props {
  address: string
  signTransaction: (xdr: string) => Promise<string>
  onSuccess: () => void | Promise<void>
  onClose: () => void
}

const PRESETS = [
  { label: '1 Week', days: 7 },
  { label: '1 Month', days: 30 },
  { label: '3 Months', days: 90 },
]

export function CreateVaultModal({ address, signTransaction, onSuccess, onClose }: Props) {
  const [nickname, setNickname] = useState('')
  const [amount, setAmount] = useState('')
  const [preset, setPreset] = useState<number | null>(null)
  const [customDate, setCustomDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getUnlockTimestamp = (): number | null => {
    if (preset !== null) {
      return Math.floor(Date.now() / 1000) + preset * 86400
    }
    if (customDate) {
      const ts = Math.floor(new Date(customDate).getTime() / 1000)
      if (ts <= Math.floor(Date.now() / 1000)) return null
      return ts
    }
    return null
  }

  const handleSubmit = async () => {
    if (!nickname.trim()) { setError('Nickname required'); return }
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) { setError('Enter a valid amount'); return }
    const unlockTime = getUnlockTimestamp()
    if (!unlockTime) { setError('Select a valid unlock date'); return }

    setLoading(true)
    setError(null)

    try {
      const stroops = xlmToStroops(amt)
      const txHash = await contractCreateVault(address, nickname.trim(), stroops, unlockTime, signTransaction)
      appendTxRecord(address, {
        type: 'lock',
        vaultId: 0,
        nickname: nickname.trim(),
        amount: amt,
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

  const minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  const inputStyle = {
    background: '#0d1117',
    border: '1px solid #30363d',
    color: '#e2e8f0',
    padding: '12px 16px',
    fontFamily: 'var(--font-ui), sans-serif',
    fontSize: '14px',
    width: '100%',
    outline: 'none',
    borderRadius: '8px',
    transition: 'border-color 0.2s',
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(8,10,12,0.86)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 50,
      padding: '20px',
      backdropFilter: 'blur(4px)',
    }}>
      <div style={{
        background: '#15171a',
        border: '1px solid #2a3036',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '440px',
        padding: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-ui), sans-serif', fontSize: '18px', color: '#ffffff', fontWeight: 600, letterSpacing: '-0.01em' }}>
            Lock Funds
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '24px', transition: 'color 0.2s' }} onMouseOver={(e) => e.currentTarget.style.color = '#e2e8f0'} onMouseOut={(e) => e.currentTarget.style.color = '#8b949e'}>×</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '12px', color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vault Name</label>
          <input
            style={inputStyle}
            placeholder="e.g. Emergency Fund"
            maxLength={32}
            value={nickname}
            onChange={e => setNickname(e.target.value)}
          />
          <span style={{ fontSize: '11px', color: '#8b949e', textAlign: 'right', fontFamily: 'var(--font-ui), sans-serif' }}>{nickname.length}/32</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '12px', color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount (XLM)</label>
          <div style={{ position: 'relative' }}>
            <input
              style={inputStyle}
              type="number"
              placeholder="0.00"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
          </div>
          {amount && parseFloat(amount) > 0 && (
            <span style={{ fontSize: '12px', color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif' }}>
              = {(parseFloat(amount) * 10_000_000).toLocaleString()} stroops
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ fontSize: '12px', color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lock Duration</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => { setPreset(p.days); setCustomDate('') }}
                style={{
                  flex: 1,
                  background: preset === p.days ? '#238636' : '#1c2024',
                  border: `1px solid ${preset === p.days ? '#2ea043' : '#30363d'}`,
                  color: preset === p.days ? '#ffffff' : '#e2e8f0',
                  padding: '10px 8px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui), sans-serif',
                  fontSize: '12px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                }}
              >
                {p.label}
              </button>
            ))}
            <button
              onClick={() => setPreset(null)}
              style={{
                flex: 1,
                background: preset === null && customDate ? '#238636' : '#1c2024',
                border: `1px solid ${preset === null && customDate ? '#2ea043' : '#30363d'}`,
                color: preset === null && customDate ? '#ffffff' : '#e2e8f0',
                padding: '10px 8px',
                cursor: 'pointer',
                fontFamily: 'var(--font-ui), sans-serif',
                fontSize: '12px',
                borderRadius: '8px',
                fontWeight: 600,
                transition: 'all 0.2s',
              }}
            >
              Custom
            </button>
          </div>
          {preset === null && (
            <input
              style={{ ...inputStyle, colorScheme: 'dark' }}
              type="date"
              min={minDate}
              value={customDate}
              onChange={e => setCustomDate(e.target.value)}
            />
          )}
          {getUnlockTimestamp() && (
            <span style={{ fontSize: '12px', color: '#2ea043', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 500, marginTop: '4px' }}>
              Unlocks on {new Date(getUnlockTimestamp()! * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          )}
        </div>

        {error && (
          <div style={{ color: '#ff7b72', background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.4)', borderRadius: '8px', padding: '12px', fontSize: '13px', fontFamily: 'var(--font-ui), sans-serif', fontWeight: 500 }}>
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            background: loading ? 'rgba(35, 134, 54, 0.6)' : '#238636',
            border: 'none',
            color: '#ffffff',
            padding: '14px',
            cursor: loading ? 'default' : 'pointer',
            fontFamily: 'var(--font-ui), sans-serif',
            fontSize: '14px',
            letterSpacing: '0.02em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            borderRadius: '8px',
            fontWeight: 600,
            marginTop: '8px',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={(e) => {
            if (!loading) {
              e.currentTarget.style.background = '#2ea043';
            }
          }}
          onMouseOut={(e) => {
            if (!loading) {
              e.currentTarget.style.background = '#238636';
            }
          }}
        >
          {loading && <span className="spinner" />}
          {loading ? 'Confirming in Wallet...' : 'Lock Funds'}
        </button>
      </div>
    </div>
  )
}
