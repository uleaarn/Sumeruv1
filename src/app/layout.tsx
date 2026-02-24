import type { Metadata, Viewport } from 'next'
import { Spectral, Inter, Noto_Serif_Devanagari } from 'next/font/google'
import './globals.css'
import { DBProvider } from '@/context/DBContext'
import { RitualProvider } from '@/context/RitualContext'
import { SankalpProvider } from '@/context/SankalpContext'

const spectral = Spectral({
  subsets: ['latin'],
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-spectral',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const devanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600'],
  variable: '--font-devanagari',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Sumeru',
  description: 'Sacred Practice OS — mantra sadhana',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Sumeru',
  },
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/icon-192x192.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#0e0e0e',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${spectral.variable} ${inter.variable} ${devanagari.variable}`}
    >
      <body className="bg-void text-bone font-inter antialiased">
        <DBProvider>
          <RitualProvider>
            <SankalpProvider>
              {children}
            </SankalpProvider>
          </RitualProvider>
        </DBProvider>
      </body>
    </html>
  )
}
