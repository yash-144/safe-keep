import type { Metadata } from 'next'
import { DM_Sans, Manrope } from 'next/font/google'
import './globals.css'

const uiFont = Manrope({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
})

const brandFont = DM_Sans({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-brand',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Safekeep — Time-Locked Savings Vault',
  description: 'Lock XLM in named savings vaults on Stellar testnet. Withdraw anytime — early withdrawal costs a 5% penalty.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${uiFont.variable} ${brandFont.variable}`}>{children}</body>
    </html>
  )
}
