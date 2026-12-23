import type { Metadata } from 'next';
import { Inter, Inter_Tight, Reddit_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter-tight',
  display: 'swap',
});

const redditMono = Reddit_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-reddit-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'The Velvet Box — Order Manifest',
  description:
    'Track jewellery reorders, gram weights, karigar deliveries, and WhatsApp order sheets in one calm workspace.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'The Velvet Box — Order Manifest',
    description:
      'Track jewellery reorders, gram weights, karigar deliveries, and WhatsApp order sheets in one calm workspace.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Velvet Box — Order Manifest',
    description:
      'Track jewellery reorders, gram weights, karigar deliveries, and WhatsApp order sheets in one calm workspace.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable} ${redditMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-gradient-to-br from-canvas-start to-canvas-end text-on-surface font-body antialiased"
      >
        {children}
      </body>
    </html>
  );
}
