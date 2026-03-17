import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen text-text-primary flex items-center justify-center p-4">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display uppercase tracking-[3px] text-accent glow-text">404</h1>
        <p className="text-text-muted">Message not found</p>
        <Link
          href="/"
          className="inline-block px-4 py-2 min-h-[44px] bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30 rounded font-display uppercase tracking-wider text-sm transition-all shadow-glow-cyan-sm"
        >
          Create New Message
        </Link>
      </div>
    </div>
  );
}
