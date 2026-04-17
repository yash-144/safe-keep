'use client'
import { useEffect, useState } from 'react'
import { getTimeRemaining } from '../lib/stellar'
import type { TimeRemaining } from '../types'

interface Props {
  unlockTime: number
}

export function CountdownTimer({ unlockTime }: Props) {
  const [time, setTime] = useState<TimeRemaining>(getTimeRemaining(unlockTime))

  useEffect(() => {
    if (time.isUnlocked) return
    const id = setInterval(() => {
      setTime(getTimeRemaining(unlockTime))
    }, 1000)
    return () => clearInterval(id)
  }, [unlockTime, time.isUnlocked])

  if (time.isUnlocked) {
    return (
      <span style={{ color: '#2ea043', fontFamily: 'var(--font-ui), sans-serif', fontSize: '13px', letterSpacing: '0.04em', fontWeight: 600 }}>
        Unlocked — Ready for withdrawal
      </span>
    )
  }

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <span style={{ fontFamily: 'var(--font-brand), sans-serif', fontSize: '15px', color: '#e2e8f0', letterSpacing: '0.02em', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
      <span style={{ fontSize: '13px', color: '#8b949e', fontFamily: 'var(--font-ui), sans-serif', marginRight: '4px' }}>Unlocks in:</span>
      {time.days > 0 && `${pad(time.days)}d `}{pad(time.hours)}h {pad(time.minutes)}m {pad(time.seconds)}s
    </span>
  )
}
