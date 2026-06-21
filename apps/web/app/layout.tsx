import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'CIRCL: The daily check-in for the people who matter.', template: '%s | CIRCL' },
  description: '95% of people achieve their goals with structured accountability. CIRCL is small, private circles that keep each other honest, every day.',
  keywords: ['accountability', 'habit tracking', 'social goals', 'daily check-in', 'small group'],
  authors: [{ name: 'CIRCL Inc.' }],
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://circl.app',
    siteName: 'CIRCL',
    title: 'CIRCL: Your circle keeps you honest.',
    description: '95% of people achieve their goals with structured accountability. Join the daily check-in for the people who matter.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'CIRCL' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@circl',
    creator: '@circl',
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: '#1A1A2E',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
