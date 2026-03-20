import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import { SidebarProvider } from '@/context/SidebarContext'
import GlobalLoadingOverlay from '@/components/ui/GlobalLoadingOverlay'
import GlobalFetchTracker from '@/components/ui/GlobalFetchTracker'
import { ToastProvider } from '@/components/ui/ToastContext'
import LayoutWrapper from '@/components/layout/LayoutWrapper'
import './globals.css'

const outfit = Outfit({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Lotto App',
  description: 'Next.js + NestJS + PostgreSQL',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th">
      <body className={outfit.className}>
        <SidebarProvider>
          <ToastProvider>
            <GlobalFetchTracker />
            <LayoutWrapper>{children}</LayoutWrapper>
            <GlobalLoadingOverlay />
          </ToastProvider>
        </SidebarProvider>
      </body>
    </html>
  )
}
