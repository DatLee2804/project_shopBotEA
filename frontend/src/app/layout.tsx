import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'ShopBotAZ - Hệ thống Bot EA, Indicator & Signal MT4/MT5 Chuẩn Quỹ',
  description:
    'ShopBotAZ cung cấp giải pháp giao dịch tự động toàn diện từ A-Z: Bot EA, Indicator Non-Repaint và Signal Copy Trade trên MetaTrader 4 & MetaTrader 5.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('shopbotaz_theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex flex-col min-h-screen bg-canvas text-slate-900 antialiased transition-colors duration-200">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

