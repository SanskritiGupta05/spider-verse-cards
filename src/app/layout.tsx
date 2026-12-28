import type { Metadata, Viewport } from 'next'
import { Kalam, Saira_Condensed } from 'next/font/google'
import './globals.css'

const saira = Saira_Condensed({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-saira',
})

const kalam = Kalam({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-kalam',
})

export const metadata: Metadata = {
  title: 'Spider-Verse Card Reveal',
  description: 'One universe. One destiny. Reveal your Spider.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(max-width: 767px)', color: '#060101' },
    { media: '(min-width: 768px)', color: '#ffffff' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${saira.variable} ${kalam.variable} h-full`}>
      <body className="min-h-full overflow-hidden antialiased">
        {children}
      </body>
    </html>
  )
}
