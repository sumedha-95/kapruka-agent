import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/context/CartContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Buddy by Kapruka',
  description: 'Your Kapruka shopping best friend, powered by AI',
  icons: { icon: 'https://www.kapruka.com/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="h-full font-sans">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
