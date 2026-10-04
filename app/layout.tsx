import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

export const metadata: Metadata = {
  title: 'Thuthiyin Geethangal',
  description: 'Tamil and Malayalam Christian Hymns & Song Sheets',
  applicationName: 'Thuthiyin Geethangal',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Geethangal',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: '/icons/applogo2024.jpg',
    apple: '/icons/applogo2024.jpg',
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
          <div className="app-viewport">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
