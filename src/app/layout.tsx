// src\app\layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SIPP BKPSDM Kabupaten Buleleng',
  description: 'Sistem Informasi Pelayanan Publik BKPSDM Kabupaten Buleleng',
  icons: {
    icon: '/logo-bkpsdm.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="antialiased">
        {children}
        <Toaster
          position="top-right"
          gutter={14}
          containerStyle={{
            top: 20,
            right: 20,
            left: 20,
            bottom: 20,
          }}
          toastOptions={{
            style: {
              background: '#ffffff',
              color: '#111827',
              borderRadius: '14px',
              border: '1px solid #f3f4f6',
              boxShadow:
                '0 10px 15px -3px rgba(0,0,0,0.06), 0 4px 6px -4px rgba(0,0,0,0.06)',
              padding: '14px 16px',
              fontSize: '14px',
              fontWeight: 500,
              maxWidth: '420px',
              minWidth: '340px',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#ffffff' },
              duration: 4000,
            },
            error: {
              iconTheme: { primary: '#f43f5e', secondary: '#ffffff' },
              duration: 6000,
            },
            loading: {
              iconTheme: { primary: '#1d4ed8', secondary: '#ffffff' },
            },
          }}
        />
      </body>
    </html>
  );
}
