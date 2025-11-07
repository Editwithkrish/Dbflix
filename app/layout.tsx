import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { DatabaseProvider } from '@/contexts/DatabaseContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DBFlix - The Netflix of Databases',
  description: 'Watch your database come alive — query, normalize, and visualize with cinematic precision.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DatabaseProvider>
          {children}
        </DatabaseProvider>
      </body>
    </html>
  );
}
