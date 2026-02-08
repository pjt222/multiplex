import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Multiplex Encoder',
  description: 'Visual encoder using multiple orthogonal channels - encode text into colorful symbols',
  keywords: ['encoder', 'visual', 'ternary', 'binary', 'symbols'],
  authors: [{ name: 'Philipp Thoss' }],
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="%231a1a2e"/><rect x="4" y="4" width="10" height="10" rx="2" fill="%235ec962"/><circle cx="22" cy="9" r="5" fill="%2321918c"/><rect x="4" y="18" width="10" height="10" rx="2" fill="%237e4e90" opacity="0.7"/><rect x="17" y="18" width="10" height="10" rx="2" fill="%23fde725"/></svg>',
  },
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
