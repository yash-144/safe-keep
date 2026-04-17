'use client'
import { truncateAddress } from '../lib/stellar'
import { useState } from 'react'
import type { WalletState } from '../types'

interface Props {
  wallet: WalletState
  onConnect: () => Promise<void>
  onDisconnect: () => void
}

export function WalletConnect({ wallet, onConnect, onDisconnect }: Props) {
  const [hovered, setHovered] = useState(false)

  const handleConnect = async () => {
    await onConnect()
  }

  const handleDisconnect = () => {
    onDisconnect()
  }

  if (wallet.connected && wallet.address) {
    return (
      <button
        onClick={handleDisconnect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: hovered ? '#38171c' : '#1c2024',
          border: `1px solid ${hovered ? '#f85149' : '#2a3036'}`,
          color: hovered ? '#f85149' : '#e2e8f0',
          padding: '10px 16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontFamily: 'var(--font-ui), sans-serif',
          fontSize: '13px',
          transition: 'all 0.2s ease',
          borderRadius: '8px',
          fontWeight: 600,
          letterSpacing: '0.02em',
        }}
      >
        <span style={{
          width: '6px', height: '6px',
          borderRadius: '50%',
          background: hovered ? '#f85149' : '#2ea043',
          transition: 'background 0.2s ease',
          boxShadow: `0 0 8px ${hovered ? '#f85149' : '#2ea043'}80`
        }} />
        {hovered ? 'Disconnect' : truncateAddress(wallet.address)}
      </button>
    )
  }

  return (
    <button
      onClick={handleConnect}
      disabled={wallet.connecting}
      style={{
        background: '#e2e8f0',
        border: 'none',
        color: '#0d1117',
        padding: '10px 16px',
        cursor: wallet.connecting ? 'default' : 'pointer',
        fontFamily: 'var(--font-ui), sans-serif',
        fontSize: '13px',
        letterSpacing: '0.02em',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        opacity: wallet.connecting ? 0.7 : 1,
        borderRadius: '8px',
        fontWeight: 600,
        boxShadow: '0 2px 8px rgba(226, 232, 240, 0.1)',
        transition: 'all 0.2s ease',
      }}
    >
      {wallet.connecting && <span className="spinner" />}
      {wallet.connecting ? 'Connecting...' : 'Connect Wallet'}
    </button>
  )
}
