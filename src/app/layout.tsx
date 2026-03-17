import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Multiplex Encoder',
  description: 'Visual encoder using multiple orthogonal channels - encode text into colorful symbols',
  keywords: ['encoder', 'visual', 'ternary', 'binary', 'symbols'],
  authors: [{ name: 'Philipp Thoss' }],
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="%230a0a0f"/><rect x="4" y="4" width="10" height="10" rx="2" fill="%2300f0ff"/><circle cx="22" cy="9" r="5" fill="%2321918c"/><rect x="4" y="18" width="10" height="10" rx="2" fill="%237e4e90" opacity="0.7"/><rect x="17" y="18" width="10" height="10" rx="2" fill="%235ec962"/></svg>',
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&family=Share+Tech+Mono&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-bg-primary text-text-primary font-mono antialiased">
        {children}
      </body>
    </html>
  );
}
