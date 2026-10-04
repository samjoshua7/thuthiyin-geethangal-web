import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ModalCoordinatorProvider } from '@/components/providers/ModalCoordinator';
import { ServiceWorkerRegistrar } from '@/components/pwa/ServiceWorkerRegistrar';

export const metadata: Metadata = {
  title: 'Thuthiyin Geethangal',
  description: 'Tamil and Malayalam Christian Hymns & Song Sheets',
  applicationName: 'Thuthiyin Geethangal',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Geethangal',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#005E9B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ta">
      <body>
        <ThemeProvider>
          <ModalCoordinatorProvider>
            <ServiceWorkerRegistrar />
            <div className="app-viewport">
              {children}
            </div>
          </ModalCoordinatorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
