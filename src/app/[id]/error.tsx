'use client';

import Link from 'next/link';

export default function MessageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen text-gray-100 flex items-center justify-center p-4">
      <div className="text-center space-y-4 max-w-md">
        <h1 className="text-4xl font-bold text-red-400 font-mono">Error</h1>
        <p className="text-gray-400">Failed to load message</p>
        <p className="text-sm text-gray-500">{error.message}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="px-4 py-2 bg-green-600 rounded text-white hover:bg-green-500"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-700 rounded text-white hover:bg-gray-600"
          >
            Back to Encoder
          </Link>
        </div>
      </div>
    </div>
  );
}
