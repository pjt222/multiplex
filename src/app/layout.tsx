import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Multiplex Encoder',
  description: 'Visual encoder using multiple orthogonal channels - encode text into colorful symbols',
  keywords: ['encoder', 'visual', 'ternary', 'binary', 'symbols'],
  authors: [{ name: 'Philipp Thoss' }],
  openGraph: {
    title: 'Multiplex Encoder',
    description: 'Visual encoder using multiple orthogonal channels',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
